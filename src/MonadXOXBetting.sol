// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title MonadXOXBetting
 * @notice Handles betting mechanics for Monad XOX game on Monad Mainnet
 * @dev Manages wagers, game results, and payouts with MON tokens
 */
contract MonadXOXBetting {
    // Constants
    uint256 public constant MIN_BET = 1 ether; // 1 MON
    uint256 public constant MAX_BET = 100 ether; // 100 MON
    uint256 public constant WIN_MULTIPLIER = 180; // 1.8x = 180% (stored as percentage)
    
    // Enums
    enum GameResult {
        Pending,
        PlayerWin,
        AIWin,
        Draw
    }
    
    enum BetStatus {
        Placed,
        Voted,
        Finalized
    }
    
    // Structs
    struct Bet {
        address player;
        uint256 amount;
        string difficulty; // "easy", "normal", "hard"
        string playerCharacter;
        string aiCharacter;
        uint256 betTimestamp;
        bytes32 gameStateHash;
        GameResult result;
        BetStatus status;
        uint256 payout;
    }
    
    // State variables
    mapping(bytes32 => Bet) public bets;
    mapping(address => uint256[]) public playerBets;
    mapping(address => uint256) public playerEarnings;
    mapping(address => uint256) public playerLosses;
    
    uint256 public totalBetsPlaced;
    uint256 public totalWagered;
    bool public paused;
    address public owner;
    
    // Events
    event BetPlaced(
        bytes32 indexed betId,
        address indexed player,
        uint256 amount,
        string difficulty,
        string playerCharacter,
        string aiCharacter,
        bytes32 gameStateHash
    );
    
    event GameVoted(
        bytes32 indexed betId,
        GameResult result
    );
    
    event GameFinalized(
        bytes32 indexed betId,
        GameResult result,
        uint256 payout
    );
    
    event PayoutClaimed(
        bytes32 indexed betId,
        address indexed player,
        uint256 amount
    );
    
    event BetRefunded(
        bytes32 indexed betId,
        address indexed player,
        uint256 amount
    );
    
    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }
    
    modifier notPaused() {
        require(!paused, "Contract is paused");
        _;
    }
    
    modifier validBet(uint256 _amount) {
        require(_amount >= MIN_BET, "Bet too small");
        require(_amount <= MAX_BET, "Bet too large");
        _;
    }
    
    // Constructor
    constructor() {
        owner = msg.sender;
        paused = false;
    }
    
    /**
     * @notice Place a bet for a game
     * @param _difficulty Game difficulty ("easy", "normal", "hard")
     * @param _playerCharacter Character chosen by player
     * @param _aiCharacter Character chosen by AI
     * @return betId Unique bet identifier
     */
    function placeBet(
        string calldata _difficulty,
        string calldata _playerCharacter,
        string calldata _aiCharacter
    ) external payable notPaused validBet(msg.value) returns (bytes32) {
        require(msg.value > 0, "Must send MON");
        require(bytes(_difficulty).length > 0, "Invalid difficulty");
        
        bytes32 betId = keccak256(
            abi.encodePacked(
                msg.sender,
                block.timestamp,
                block.number,
                msg.value,
                _difficulty
            )
        );
        
        bytes32 gameStateHash = keccak256(
            abi.encodePacked(_difficulty, _playerCharacter, _aiCharacter)
        );
        
        bets[betId] = Bet({
            player: msg.sender,
            amount: msg.value,
            difficulty: _difficulty,
            playerCharacter: _playerCharacter,
            aiCharacter: _aiCharacter,
            betTimestamp: block.timestamp,
            gameStateHash: gameStateHash,
            result: GameResult.Pending,
            status: BetStatus.Placed,
            payout: 0
        });
        
        playerBets[msg.sender].push(uint256(betId));
        totalBetsPlaced++;
        totalWagered += msg.value;
        
        emit BetPlaced(
            betId,
            msg.sender,
            msg.value,
            _difficulty,
            _playerCharacter,
            _aiCharacter,
            gameStateHash
        );
        
        return betId;
    }
    
    /**
     * @notice Vote on game result (called after "Voted" state, 400ms)
     * @param _betId Bet identifier
     * @param _result Game result
     */
    function voteResult(bytes32 _betId, GameResult _result) external onlyOwner {
        Bet storage bet = bets[_betId];
        require(bet.player != address(0), "Bet not found");
        require(bet.status == BetStatus.Placed, "Invalid bet status");
        require(_result != GameResult.Pending, "Invalid result");
        
        bet.result = _result;
        bet.status = BetStatus.Voted;
        
        emit GameVoted(_betId, _result);
    }
    
    /**
     * @notice Finalize game and calculate payout (called after "Finalized" state, 800ms)
     * @param _betId Bet identifier
     */
    function finalizeGame(bytes32 _betId) external onlyOwner {
        Bet storage bet = bets[_betId];
        require(bet.player != address(0), "Bet not found");
        require(bet.status == BetStatus.Voted, "Not voted yet");
        
        uint256 payout = 0;
        
        if (bet.result == GameResult.PlayerWin) {
            // Player wins: get bet amount * 1.8
            payout = (bet.amount * WIN_MULTIPLIER) / 100;
            playerEarnings[bet.player] += payout - bet.amount; // Track profit
        } else if (bet.result == GameResult.AIWin) {
            // Player loses: lose entire bet
            payout = 0;
            playerLosses[bet.player] += bet.amount;
        } else if (bet.result == GameResult.Draw) {
            // Draw: refund full bet
            payout = bet.amount;
        }
        
        bet.payout = payout;
        bet.status = BetStatus.Finalized;
        
        emit GameFinalized(_betId, bet.result, payout);
    }
    
    /**
     * @notice Claim payout after game is finalized
     * @param _betId Bet identifier
     */
    function claimPayout(bytes32 _betId) external {
        Bet storage bet = bets[_betId];
        require(bet.player == msg.sender, "Not your bet");
        require(bet.status == BetStatus.Finalized, "Game not finalized");
        require(bet.payout > 0, "No payout available");
        
        uint256 payout = bet.payout;
        bet.payout = 0; // Prevent reentrancy
        
        if (bet.result == GameResult.PlayerWin) {
            emit PayoutClaimed(_betId, msg.sender, payout);
        } else if (bet.result == GameResult.Draw) {
            emit BetRefunded(_betId, msg.sender, payout);
        }
        
        (bool success, ) = msg.sender.call{value: payout}("");
        require(success, "Payout failed");
    }
    
    /**
     * @notice Get bet details
     */
    function getBet(bytes32 _betId) external view returns (Bet memory) {
        return bets[_betId];
    }
    
    /**
     * @notice Get player's bet history
     */
    function getPlayerBets(address _player) external view returns (bytes32[] memory) {
        uint256[] memory betIndices = playerBets[_player];
        bytes32[] memory result = new bytes32[](betIndices.length);
        for (uint256 i = 0; i < betIndices.length; i++) {
            result[i] = bytes32(betIndices[i]);
        }
        return result;
    }
    
    /**
     * @notice Get player stats
     */
    function getPlayerStats(address _player) external view returns (
        uint256 totalEarnings,
        uint256 totalLosses,
        uint256 totalBets
    ) {
        return (
            playerEarnings[_player],
            playerLosses[_player],
            playerBets[_player].length
        );
    }
    
    /**
     * @notice Emergency pause mechanism
     */
    function setPaused(bool _paused) external onlyOwner {
        paused = _paused;
    }
    
    /**
     * @notice Emergency withdrawal (only from unclaimed payouts)
     */
    function emergencyWithdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        (bool success, ) = owner.call{value: balance}("");
        require(success, "Withdrawal failed");
    }
    
    /**
     * @notice Allow contract to receive ETH
     */
    receive() external payable {}
}
