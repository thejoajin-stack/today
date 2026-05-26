# Security Specification: Educational Break Timer

## 1. Data Invariants

1. **Owner-Only Read & List**: Users can only read, write, or list history they created. There is no public sharing of break history logs across users.
2. **Strict Structure**:
   - `userId` must equal `request.auth.uid`.
   - `duration` must be a positive integer, max 24 hours (86400 seconds).
   - `theme` must be a string.
   - `completed` must be a boolean.
   - `createdAt` must be the server timestamp (`request.time`).
   - `userEmail` must match `request.auth.token.email`.
3. **No Unauthenticated Access**: Standard storage operations require authenticated users with verified emails (represented by `request.auth.token.email_verified == true`).
4. **Immutable Fields**: `userId`, `duration`, `createdAt`, `userEmail` are immutable. Users cannot modify logged histories once they are written. Let's make `breaks` immutable or highly restricted (e.g. only allow creation and deletion, no updates, or restrict any update). In fact, once a history is logged, it doesn't need to be updated! If a user wants to delete history, they can do so. Thus, no standard update should be allowed, or if update is allowed, it's blocked entirely. This is even more secure!

## 2. The Dirty Dozen Payloads

Here are 12 specific payloads or operations that MUST be prevented:

1. **Unauthenticated Create**: Attempting to log a break when not logged in. -> REJECT
2. **Identity Spoofing**: Logged-in user `A` tries to create a log with `userId: "user_B"`. -> REJECT
3. **Email Spoofing**: Logged-in user tries to specify `userEmail: "admin@google.com"` when their actual email is `instructor@school.edu`. -> REJECT
4. **Giant ID Poisoning**: Specifying a 10KB string as the document ID. -> REJECT
5. **Denial of Wallet Payload**: Specifying a 500KB string for the `note` or `theme`. -> REJECT
6. **Negative Duration**: Creating a log with `duration: -60`. -> REJECT
7. **Ludicrous Duration**: Creating a log with `duration: 99999999`. -> REJECT
8. **Future Timestamp Fraud**: Specifying a client-side future date like `2030-01-01` as `createdAt`. -> REJECT
9. **History Manipulation (Update)**: Attempting to update a logged history text or details to falsify historical metrics. -> REJECT
10. **Blanket Query Scraping**: Attempting to fetch all database records (`breaks`) without filter. -> REJECT
11. **Other User's History Access**: Trying to reading another user's break history document directly. -> REJECT
12. **Malicious field injection**: Injecting extra system properties (e.g., `role: "admin"`) to check if they persist. -> REJECT
