# Security Specification — Hospital Access Project Platform

## 1. Data Invariants
1. Every submission must belong to one of the three valid classes (`3م / أ`, `3م / ب`, `3م / ج`).
2. Only verified admin teachers (`asab333asab@gmail.com` with `email_verified == true` or UID in `/admins/{uid}`) may list all submissions, delete submissions, or modify `teacherGrade`, `teacherNote`, and `status == 'reviewed'`.
3. Students cannot list or scrape other students' submissions (`allow list: if isAdmin()`).
4. A student may create a submission with a high-entropy `submissionId` (>= 16 chars) and `editToken` (>= 16 chars) and can only update her own submission if she presents the matching immutable `editToken` and cannot touch `teacherGrade`, `teacherNote`, or `createdAt`.
5. `completionPercent` must be bounded between `0` and `100`, all arrays have strict `.size()` bounds, and all timestamps (`createdAt`, `updatedAt`) must equal `request.time`.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Unauthenticated List Scrape**: Non-admin executes `list` on `/submissions` -> `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: User with `email == 'asab333asab@gmail.com'` and `email_verified == false` attempts `list` -> `PERMISSION_DENIED`.
3. **Invalid Class Enum**: Create submission with `classRoom: '4م / أ'` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Create submission with extra ghost key `isApproved: true` -> `PERMISSION_DENIED`.
5. **Student Self-Grading**: Student updates own submission changing `teacherGrade` or `teacherNote` -> `PERMISSION_DENIED`.
6. **Student Token Tampering**: Student updates another student's submission without matching `editToken` -> `PERMISSION_DENIED`.
7. **Immutable Field Modification**: Update changes `createdAt` or `submissionId` or `editToken` -> `PERMISSION_DENIED`.
8. **Client Timestamp Forgery**: Create submission with backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
9. **Resource Exhaustion (1MB String)**: Create submission with 500-char `studentName` -> `PERMISSION_DENIED`.
10. **Unbounded Array Attack**: Create submission with 50 relationships (`> 10`) -> `PERMISSION_DENIED`.
11. **ID Poisoning**: Create submission with invalid characters or short ID (`submissionId: "abc"`) -> `PERMISSION_DENIED`.
12. **Unauthorized Deletion**: Non-admin attempts to delete a submission -> `PERMISSION_DENIED`.
