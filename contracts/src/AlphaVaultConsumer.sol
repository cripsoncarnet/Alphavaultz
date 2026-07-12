// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title AlphaVaultConsumer
/// @notice REFERENCE IMPLEMENTATION — HTTP precompile consumer for fetching public token data on Ritual Chain.
///         Uses the HTTP precompile (0x0801) to call external APIs with TEE verification.
///         All responses are verified by TEE attestation before settlement.
///
/// @dev STATUS: NOT YET DEPLOYED. The frontend currently calls 0x0801 directly via
///      sendTransaction (valid per ritual-dapp-http skill). This contract provides an
///      on-chain wrapper for batch operations and event logging if needed.
///
///      To deploy:
///        1. Install forge-std: forge install foundry-rs/forge-std
///        2. Set PRIVATE_KEY and RITUAL_RPC_URL in .env
///        3. Run: forge script script/Deploy.s.sol --rpc-url $RITUAL_RPC_URL --broadcast

interface IRitualWallet {
    function deposit(uint256 lockDuration) external payable;
    function balanceOf(address user) external view returns (uint256);
    function lockUntil(address user) external view returns (uint256);
}

contract AlphaVaultConsumer {
    // ===== Constants =====
    address constant HTTP_PRECOMPILE = 0x0000000000000000000000000000000000000801;
    address constant RITUAL_WALLET = 0x532F0dF0896F353d8C3DD8cc134e8129DA2a3948;

    // ===== Events =====
    event TokenDataRequested(string indexed tokenId, address indexed requester);
    event ResponseReceived(uint16 status, bytes body);
    event RequestFailed(string error);
    event FeesDeposited(address indexed user, uint256 amount, uint256 lockDuration);

    // ===== Structs =====
    struct HTTPResponse {
        uint16 status;
        string[] headerKeys;
        string[] headerValues;
        bytes body;
        string errorMessage;
    }

    // ===== Fee Management =====

    /// @notice Deposit RITUAL into RitualWallet for async precompile fees
    /// @param lockDuration Number of blocks to lock the deposit
    function depositForFees(uint256 lockDuration) external payable {
        IRitualWallet(RITUAL_WALLET).deposit{value: msg.value}(lockDuration);
        emit FeesDeposited(msg.sender, msg.value, lockDuration);
    }

    /// @notice Check RitualWallet balance for a user
    function checkBalance(address user) external view returns (uint256) {
        return IRitualWallet(RITUAL_WALLET).balanceOf(user);
    }

    /// @notice Check lock expiry for a user
    function checkLockUntil(address user) external view returns (uint256) {
        return IRitualWallet(RITUAL_WALLET).lockUntil(user);
    }

    // ===== Internal HTTP Helper =====

    function _makeHTTPCall(bytes memory input)
        internal
        returns (HTTPResponse memory)
    {
        (bool success, bytes memory rawOutput) = HTTP_PRECOMPILE.call(input);
        require(success, "Precompile call failed");
        // Decode the async envelope: (bytes simmedInput, bytes actualOutput)
        (, bytes memory actualOutput) = abi.decode(rawOutput, (bytes, bytes));
        return abi.decode(actualOutput, (HTTPResponse));
    }

    function _emitResult(HTTPResponse memory resp)
        internal
        returns (uint16, bytes memory)
    {
        if (bytes(resp.errorMessage).length > 0) {
            emit RequestFailed(resp.errorMessage);
            return (0, bytes(""));
        }
        emit ResponseReceived(resp.status, resp.body);
        return (resp.status, resp.body);
    }

    // ===== Token Data Fetching =====

    /// @notice Fetch token price from CoinGecko via HTTP precompile
    /// @param executor TEE executor address from TEEServiceRegistry
    /// @param ttl Time-to-live in blocks (1-500)
    /// @param tokenId CoinGecko token ID (e.g., "ethereum", "bitcoin")
    function fetchTokenPrice(
        address executor,
        uint256 ttl,
        string calldata tokenId
    ) external returns (uint16, bytes memory) {
        string memory url = string(
            abi.encodePacked(
                "https://api.coingecko.com/api/v3/simple/price?ids=",
                tokenId,
                "&vs_currencies=usd&include_24hr_change=true&include_market_cap=true&include_24hr_vol=true"
            )
        );

        // 13-field HTTP encoding per ritual-dapp-http skill
        bytes memory input = abi.encode(
            executor,           // executor address
            new bytes[](0),     // encryptedSecrets (none)
            ttl,                // ttl in blocks
            new bytes[](0),     // secretSignatures (none)
            bytes(""),          // userPublicKey (none)
            url,                // target URL
            uint8(1),           // method: GET
            new string[](0),    // headerKeys (none needed for CoinGecko free API)
            new string[](0),    // headerValues
            bytes(""),          // body (empty for GET)
            uint256(0),         // dkmsKeyIndex (not using dKMS)
            uint8(0),           // dkmsKeyFormat
            false               // piiEnabled
        );

        emit TokenDataRequested(tokenId, msg.sender);
        return _emitResult(_makeHTTPCall(input));
    }

    /// @notice Fetch detailed token info from CoinGecko
    /// @param executor TEE executor address
    /// @param ttl Time-to-live in blocks
    /// @param tokenId CoinGecko token ID
    function fetchTokenInfo(
        address executor,
        uint256 ttl,
        string calldata tokenId
    ) external returns (uint16, bytes memory) {
        string memory url = string(
            abi.encodePacked(
                "https://api.coingecko.com/api/v3/coins/",
                tokenId,
                "?localization=false&tickers=false&community_data=false&developer_data=false"
            )
        );

        bytes memory input = abi.encode(
            executor,
            new bytes[](0),
            ttl,
            new bytes[](0),
            bytes(""),
            url,
            uint8(1),           // GET
            new string[](0),
            new string[](0),
            bytes(""),
            uint256(0),
            uint8(0),
            false
        );

        emit TokenDataRequested(tokenId, msg.sender);
        return _emitResult(_makeHTTPCall(input));
    }

    /// @notice Accept native RITUAL transfers
    receive() external payable {}
}
