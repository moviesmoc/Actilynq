# ActiLynq — Faculty Presentation Guide & Viva Q&A

**Institution:** The Maharaja Sayajirao University of Baroda (FS MCA-I, Group 3)  
**Presenters:** Nilesh Dhankani (Roll No. 38) & Shailja Parmar (Roll No. 39)  
**Demonstration Duration:** 5–7 Minutes  
**Audience:** External Faculty Reviewers / MCA Practical & Viva Examiners  
**Core Thesis:** Moving from passive CRM storage to an **action-oriented, travel-specific workflow** with a transparent, explainable Next-Action Engine.

---

## 5-Minute 2-Person Demonstration Sequence

### Part A — Shailja Parmar (0:00 – 2:30): Overview, Login, Lead CRUD, Pipeline & Reports

#### Step 1: Landing, Problem Statement & Login (0:00 – 1:00)
1. Open the deployed application (`https://actilynq.onrender.com`) or local backup (`http://localhost:5173`).
2. Explain the problem statement on the **Landing Page**:
   > *"Most travel agencies drown in open enquiries across calls and WhatsApp. The central question ActiLynq answers every morning for the salesperson is: **What should I do next for this travel enquiry, and why?**"*
3. Go to **Login** (`/login`) and sign in with the seeded Demo Workspace (`demo@actilynq.com` / `DemoPassword123!`), or register a new 14-day trial agency account.

#### Step 2: Lead Management (CRUD), Pipeline & Reports (1:00 – 2:30)
1. Navigate to **Leads** (`/app/leads`) and open **Add New Lead** (`/app/leads/new`). Create or inspect a lead to explain how React controlled forms (`useState`) send JSON via Axios to Express and store documents in MongoDB via Mongoose (`Lead` schema).
2. Navigate to **Pipeline** (`/app/pipeline`) to show the visual travel sales stages (`New Enquiry` -> `Requirements Collected` -> `Package Preparation` -> `Quotation Sent` -> `Booking Confirmed` / `Lost`).
3. Navigate to **Reports** (`/app/reports`) and **Dashboard** (`/app`) to show conversion rate, pipeline value, and Recharts visualizations computed from live MongoDB documents.

---

### Part B — Nilesh Dhankani (2:30 – 5:30): Next-Action Engine, Gateways, Security & Tests

#### Step 3: The Action Center & Deterministic Rule Transparency (2:30 – 3:30)
1. Navigate to **Action Center** (`/app/actions`).
2. Show that each card has an explicit **"Why this action"** explanation box:
   - **Overdue Callback:** Due 5 hours ago for *Dr. Sneha Kulkarni*.
   - **Quotation Follow-up:** Quotation sent 3 days ago for *Amitabh Sen* (Singapore trip) with no customer contact since.
   - **Missing Requirements:** *Rajesh & Priya Sharma* (Switzerland trip) missing travel dates and traveller count.
3. Demonstrate **Filter Chips** (High Priority, Quotations, Incomplete Specs) and highlight that there is **at most one highest-priority action per lead** to prevent conflicting tasks.

#### Step 4: Two-Step Verified Outreach & Stage Progression Gateway (3:30 – 4:45)
1. Click **WhatsApp** on the quotation follow-up lead (*Amitabh Sen*) to open `https://wa.me/919830098765?text=...` with a prefilled personalized draft, then return to show the in-app verification prompt: *"Did you send the message to Amitabh Sen?"*
2. Explain to faculty:
   > *"ActiLynq does not pretend to be the WhatsApp Business API. It uses click-to-chat, and verifies whether the message was sent before updating the database. Only verified customer contact updates `lastCustomerContactAt`."*
3. Click **"Yes, Message Sent"** $\rightarrow$ Show that the recommendation immediately recalculates and clears from the queue.
4. Open *Rajesh & Priya Sharma* (`/app/leads/:id`), attempt to move `New Enquiry` to `Requirements Collected` to trigger the prerequisite validation gateway, then enter dates & 2 travellers to resolve Rule 3 (`MISSING_REQUIREMENTS`).

#### Step 5: Settings, Demo Reset & Automated Test Suite (4:45 – 5:30)
1. Navigate to **Settings** (`/app/settings`) to show agency profile, role-based team seats, and the **"Reset Demo Dataset"** button.
2. In the terminal, run `npm test` to show all **59 automated tests across 25 suites** passing (Next-Action rules, JWT tenant isolation, trial enforcement, OTP & stage validation).

---

## Likely External Viva Questions & Honest Answers

### Q1: Is the Next-Action Engine using Machine Learning or AI?
> **Answer:** *"No, and that is a deliberate architectural decision. In high-velocity travel sales, salespeople need deterministic, explainable rules, not opaque statistical scores. ActiLynq uses a transparent rule-based engine written in JavaScript with strict priority precedence and injectable timestamps. If an action appears, the salesperson sees the exact reason based on factual database dates."*

### Q2: How does ActiLynq prevent cross-tenant data leakage?
> **Answer:** *"Tenant isolation is enforced strictly on the backend. The client browser is never trusted to supply `businessId`. All database queries, updates, and aggregations filter strictly by `req.user.businessId`, which is derived from the verified HttpOnly JWT session cookie. We have automated unit and integration tests proving that Business A cannot read or modify Business B's leads."*

### Q3: Why did you separate `lastActivityAt` and `lastCustomerContactAt`?
> **Answer:** *"Because internal agency activities—like adding an internal note, adjusting a budget, or moving a stage—do not mean the customer was contacted. If a salesperson sends a quotation and then updates a note the next day, the customer still has not received a follow-up. Using `lastCustomerContactAt` prevents false-positive clearance of the quotation follow-up rule."*

### Q4: Why doesn't the app automatically detect when a WhatsApp message is delivered?
> **Answer:** *"Tracking delivery or read receipts requires the official WhatsApp Business Cloud API with approved Meta business templates and webhooks. For small travel agencies, click-to-WhatsApp via `wa.me` is zero-cost and instant. However, to maintain data integrity, we introduced a two-step confirmation modal where the agent confirms the outcome upon returning to the app."*

### Q5: Can a lead skip stages or jump from New Enquiry directly to Won?
> **Answer:** *"No. We defined a strict stage transition graph (`ALLOWED_STAGE_TRANSITIONS`). Jumping from New Enquiry to Quotation Sent is blocked. Furthermore, moving to terminal stages like Booking Confirmed or Lost locks ordinary stage edits; a terminal lead can only be reactivated through a deliberate, audited 'Reopen' operation with a required rationale."*
