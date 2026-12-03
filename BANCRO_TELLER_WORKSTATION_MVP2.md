# Bancro Service Banking App — Teller Workstation MVP 2

The existing teller/cashier administration screens are preserved. A new teller workstation is added for day-to-day branch cashier operations.

## Workstation capabilities

- Shows active teller, branch and cashier assignment.
- Shows allocated cash, Cash In, Cash Out, settled cash and current drawer position.
- Looks up customer savings accounts by account number.
- Posts customer cash deposits and withdrawals through the Bancro Teller Workstation API.
- Posts internal Bancro savings-to-savings transfers.
- Prints a Bancro receipt carrying the shared `BNC-...` reference.
- Lists recent cashier transactions and supports cash-transaction reversal where permitted.
- Lets the cashier enter the physical cash counted and records a balanced/variance result.
- Keeps existing Teller/Cashier Management available for allocation, settlement and administration.

The frontend does not perform any ledger calculation itself; balances, permissions, drawer controls and posting outcomes come from the Bancro backend.
