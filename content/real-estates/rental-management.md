# Rental Management Portal

The **Rental Management Portal** equips landlords, property managers, and tenants with automated, push-based Bitcoin rent collection, time-locked security deposits, and scheduled maintenance workflows.

## Automated Rent & Lease Invoicing

Because Bitcoin transactions are push-based rather than pull-based, the **Action Scheduler** generates recurring monthly Lightning or On-Chain payment requests and dispatches one-click settlement prompts to tenants ahead of each due date.

### Time-Locked Security Deposits
Lease security deposits are locked in a **2-of-3 Multi-Sig PSBT** contract at move-in. At lease end, landlord and tenant co-sign the release (or partial deduction) without Okaneda taking unilateral custody of tenant funds.

## Maintenance, Inspection & Compliance Scheduling

* **Inspection Windows:** Tenants and property managers confirm move-in/move-out checklists via dual-signed Action Scheduler milestones.
* **Vendor Dispatch:** Approved contractors (plumbing, electrical, HVAC) can be paid directly from scheduled maintenance milestones upon verified completion.
* **Dispute Resolution:** Unresolved deposit or habitability disputes route to the Okaneda Arbiter Desk with timestamped inspection logs and photographic evidence.
