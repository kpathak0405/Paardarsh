// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title NGOTracker
 * @author Paardarsh Studio
 * @notice Tamper-proof audit ledger for NGO expenditures denominated in INR (₹).
 *         Deployed on Ethereum Sepolia Testnet. Donors NEVER interact with this contract;
 *         it is written to exclusively by the platform admin (contract owner) and
 *         read from by anyone via public RPC for full transparency.
 */
contract NGOTracker {

    // ── Types ────────────────────────────────────────────────

    struct Expense {
        uint256 id;
        string  ngoId;
        uint256 amountInINR;   // Rupee amount (no decimals — use paise if needed)
        string  category;
        string  receiptUrl;
        uint256 timestamp;
    }

    // ── State ────────────────────────────────────────────────

    address public owner;
    Expense[] public expenses;

    // ── Events ───────────────────────────────────────────────

    event ExpenseLogged(
        uint256 indexed id,
        string  ngoId,
        uint256 amountInINR,
        string  category,
        string  receiptUrl,
        uint256 timestamp
    );

    // ── Modifiers ────────────────────────────────────────────

    modifier onlyOwner() {
        require(msg.sender == owner, "NGOTracker: caller is not the owner");
        _;
    }

    // ── Constructor ──────────────────────────────────────────

    constructor() {
        owner = msg.sender;
    }

    // ── Write Functions ──────────────────────────────────────

    /**
     * @notice Log an NGO expenditure on-chain (INR amount, off-chain receipt).
     * @param _ngoId       Unique identifier / name of the NGO.
     * @param _amountInINR Amount spent in Indian Rupees.
     * @param _category    Spending category (e.g. "Medical Supplies", "Food & Rations").
     * @param _receiptUrl  URL pointing to an off-chain receipt or proof document.
     */
    function logExpense(
        string calldata _ngoId,
        uint256 _amountInINR,
        string calldata _category,
        string calldata _receiptUrl
    ) external onlyOwner {
        uint256 expenseId = expenses.length;

        expenses.push(Expense({
            id:          expenseId,
            ngoId:       _ngoId,
            amountInINR: _amountInINR,
            category:    _category,
            receiptUrl:  _receiptUrl,
            timestamp:   block.timestamp
        }));

        emit ExpenseLogged(
            expenseId,
            _ngoId,
            _amountInINR,
            _category,
            _receiptUrl,
            block.timestamp
        );
    }

    // ── Read Functions ───────────────────────────────────────

    /**
     * @notice Return every logged expense (use off-chain pagination for large sets).
     */
    function getAllExpenses() external view returns (Expense[] memory) {
        return expenses;
    }

    /**
     * @notice Total number of expenses logged.
     */
    function getExpenseCount() external view returns (uint256) {
        return expenses.length;
    }
}
