# Simulated order execution

Market orders use the latest observation for their asset. A limit and stop-market order first reserve funds or shares. New observations evaluate pending orders for that asset in creation order. Each event settles before the next. An order transitions from pending to filled, cancelled or rejected. Those terminal states do not execute again. Full fills apply to the entire approved quantity.

## Reservations and fills

A buy limit reserves the limit price times quantity plus buy fees at that amount. This covers minimum and additional charges. A subsequent observation can fill only when both the observation and the adverse-slippage execution price are at or below the limit. A sell limit requires both prices to meet or exceed the limit. Limit orders wait for the next eligible observation after submission.

A sell limit or stop reserves the full quantity. Those same shares cannot be reserved by a separate target and stop. A stop-market sell can fill when an observation reaches or falls below the stop. A stop at PHP 95 followed by PHP 90 with zero slippage fills at PHP 90. An execution with fees exceeding sale proceeds is rejected by the simplified cash settlement rule. Cancellation, rejection and fill release reservations. A rejected or cancelled order generates no execution. A repeated identical event ID is idempotent and changed content with that ID is rejected.

Adverse slippage adds observed price times the rate to buys and subtracts it from sells. It changes gross value through the modeled fill price. The separately displayed slippage cost is informational. Fee rates and slippage are captured with each order for replay.

## Risk checks

Valid quantity, cash, share, order state and modeled lot and entered trigger tick constraints are required. Positive modeled stop and target inputs are educational references. They do not place stop or target orders. Risk and allocation preferences remain review warnings. Account-wide allocation estimates include open cost basis and pending buy reservations. Where the account and a linked plan both set a positive percentage preference, the smaller percentage determines the warning. The personal rulebook is displayed as written for manual review.

Order fee presets reuse the illustrative Philippine configuration and the independently documented FirstMetroSec example from Milestone 5. The published example has the assumptions documented in the market reference. Custom fee and slippage inputs affect future orders. Real brokerage rounding, per-symbol lot rules, and tick ladders require external verification.
