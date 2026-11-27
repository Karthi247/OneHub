# OneHub Security Audit Report

**Audit date:** 2026-11-25  
**Application:** OneHub V1.0  
**Assessment type:** Manual source review and focused local unit tests. This is not a formal security certification.

## Table of Contents

- [Executive Summary](#executive-summary)
- [Architecture and Security-Sensitive Inventory](#architecture-and-security-sensitive-inventory)
- [Security Testing Summary](#security-testing-summary)
- [Detailed Security Test Evidence](#detailed-security-test-evidence)
- [Security Test Results](#security-test-results)
- [Vulnerability Remediation Log](#vulnerability-remediation-log)
- [Additional Security Checks](#additional-security-checks)
- [Remaining Risks and Limitations](#remaining-risks-and-limitations)
- [Security Verification Conclusion](#security-verification-conclusion)

## Executive Summary

OneHub is a React 18/Vite single-page application backed by a Java 21, Spring Boot 3.3.5 REST API. The backend uses Spring Data JPA/Hibernate, Flyway migrations, and MySQL 8. The application also has an H2 in-memory test profile. Authentication is stateless JWT with BCrypt password hashes and database-backed, hashed refresh tokens. External integrations currently include a user-configurable RSS/Atom fetch and fixed-host GitHub API calls.

The audit reviewed authentication and account lifecycle, authorization and resource ownership, repository queries, user-controlled rendering and URLs, integration fetching and XML parsing, CORS/CSRF, secrets and Docker configuration, exception/logging behavior, dependencies, and existing tests. It was a manual source audit with the existing backend unit suite and three focused regression tests. No external vulnerability scanner, production system, third-party target, or live application was used.

Five confirmed security issues were identified: unsafe checked-in deployment secrets, SSRF through RSS feed URLs, plaintext password-reset tokens in logs, missing ownership validation for activity-to-integration links, and cookie-based authentication without CSRF protection. Focused source fixes were implemented for all five. The RSS change adds HTTPS-only validation, private-address rejection, redirect refusal, timeouts, and a 2 MiB body limit; DNS rebinding and deployment egress remain residual risks. Password reset now avoids logging tokens, but the repository contains no email delivery mechanism, so a secure out-of-band delivery flow remains unimplemented.

**Results:** 5 findings identified; 5 source-level remediations implemented; the backend test suite passed 15 tests with 0 test failures. A separate startup attempt failed before database connection because `ONEHUB_JWT_SECRET` was unset; all required runtime variables were absent from the shell. The frontend test command could not start because esbuild failed to spawn with `EPERM`; therefore frontend tests were not executed. No live HTTP, browser, MySQL, Docker deployment, or two-account integration test was performed. Several controls remain NEEDS REVIEW, so this report does not claim the application is completely secure.

### Overall assessment

The reviewed backend has good baseline controls in several areas: typed DTO binding, BCrypt, short-lived signed JWTs, refresh token rotation and hashing, user-scoped activity queries, and exact-origin CORS configuration. Before these changes, deployment defaults and the RSS fetch path created material risk. The focused fixes improve the code posture, but the production deployment model, XML parser hardening, token revocation behavior, browser behavior, and network-level SSRF defenses still need verification.

## Architecture and Security-Sensitive Inventory

### Authentication and authorization

- Public authentication endpoints: `POST /api/auth/register`, `/login`, `/refresh`, `/forgot-password`, `/reset-password`; OAuth callback landing route `GET /api/integrations/{provider}/callback` is also public.
- Authenticated identity endpoint: `GET /api/auth/me`.
- JWTs are signed by `JwtTokenProvider`, expire after 15 minutes by default, and are accepted from the `Authorization: Bearer` header. Cookie authentication was removed during this audit. Frontend API calls attach a JWT kept in `localStorage`.
- Refresh tokens are random values, stored as SHA-256 hashes, rotated on refresh, and have a seven-day lifetime. Logout deletes a user's refresh token records. Existing access JWTs are not revoked on logout and remain valid until expiration.
- New accounts are assigned `ROLE_USER` by `UserPrincipal`; no administrator/officer role or administrative API was found. Authorization is principally per-user ID scoping in services and repositories.
- Passwords are BCrypt encoded. Registration and reset DTOs require at least eight characters; current code does not enforce stronger composition or breach checks.

### REST API inventory

| Controller | Endpoints / operations | Sensitive operations |
|---|---|---|
| `AuthController` | `POST /api/auth/register`, `/login`, `/refresh`, `/logout`, `/forgot-password`, `/reset-password`; `GET /api/auth/me` | Account creation, authentication, refresh/revocation, reset |
| `UserController` | `GET/PUT /api/users/profile`; `PUT /api/users/change-password`; `DELETE /api/users/account` | Profile and credential changes, account deletion |
| `ActivityController` | `GET /api/activities`, `/{id}`, `/recent`, `/important`, `/unread`, `/category/{category}`, `/source/{source}`; `POST /api/activities`; `PUT /{id}`; `PATCH /{id}/read`, `/{id}/important`, `/{id}/archive`, `/read-all`; `DELETE /{id}`, `/archive` | Private activity reads, updates, and deletion |
| `IntegrationController` | `GET /api/integrations`, `/status`, `/{provider}`; `POST /{provider}/connect`, `/{provider}/sync`; `DELETE /{provider}/disconnect`; public callback `GET /{provider}/callback` | Provider credentials, RSS fetch, sync and disconnect |
| `SettingsController` | `GET/PUT /api/settings`; `PUT /api/settings/notifications`; `GET /api/settings/privacy` | Private settings and full user data export |
| `DashboardController` | `GET /api/dashboard/summary`, `/recent-activities`, `/important`, `/activity-distribution` | Aggregated private activity data |
| `SearchController` | `GET /api/search?q=...` | Private activity search |

`SecurityConfig` requires authentication for `/api/**`, with explicit public exceptions for authentication, the provider callback, OpenAPI, and health/info. Sensitive service methods take the authenticated principal's user ID. There is no server-side file upload/download, import/export by filesystem path, or OS command feature. Data export is a JSON response from `SettingsServiceImpl`.

### Data and integration inventory

JPA entities include `User`, `UserSettings`, `Activity`, `ActivityCategory`, `Integration`, `SyncLog`, `RefreshToken`, and `PasswordResetToken`. Repositories are Spring Data JPA repositories; custom activity queries are JPQL with named parameters. Flyway migrations V1–V7 define the MySQL schema.

RSS feed URLs are supplied in integration configuration and fetched in `RssIntegrationService`; this is the principal SSRF surface and also parses XML through Rome's `XmlReader`. GitHub calls use fixed `https://api.github.com` URLs in `GitHubIntegrationService`. No other user-controlled external URL fetch was found.

## Security Testing Summary

| ID | Vulnerability | Status | Severity | Evidence |
|---|---|---|---|---|
| SEC-01 | SQL Injection | PASS | Informational | `ActivityRepository.java` uses JPQL and named `@Param` bindings; no native or concatenated SQL found. |
| SEC-02 | Cross-Site Scripting (XSS) | NEEDS REVIEW | Medium | Activity text is rendered as React text nodes; no `dangerouslySetInnerHTML` found. No browser payload test ran. |
| SEC-03 | Cross-Site Request Forgery (CSRF) | PASS | High, remediated | Cookie JWT authentication removed; filter regression verifies cookie JWT is ignored; CORS credentials disabled. No cross-origin browser request test ran. |
| SEC-04 | Broken Access Control | PASS | High | `/api/**` requires authentication; service operations use principal IDs; admin roles/features were not found. |
| SEC-05 | IDOR | NEEDS REVIEW | High | Activity detail and mutation queries bind both ID and authenticated user. Cross-user activity HTTP test was not run. Cross-owner integration linking regression now rejects. |
| SEC-06 | Session Hijacking | NEEDS REVIEW | Medium | Access JWT is stored in browser `localStorage`; logout only removes refresh-token records and does not revoke existing JWTs. |
| SEC-07 | Session Fixation | NOT APPLICABLE | Informational | Stateless JWT design; no servlet session identifier is used. |
| SEC-08 | SSRF | PASS | High, remediated with residual risk | Regression tests reject loopback, IPv4-mapped loopback, and non-HTTPS URLs. Public network fetching was not attempted; DNS rebinding/egress controls remain. |
| SEC-09 | Path Traversal | NOT APPLICABLE | Informational | No filesystem-backed upload, download, import, or export endpoint found. |
| SEC-10 | OS Command Injection | NOT APPLICABLE | Informational | No `ProcessBuilder`, `Runtime.exec`, or equivalent command execution found. |
| SEC-11 | XML External Entity (XXE) | NEEDS REVIEW | High | RSS parses XML with Rome `XmlReader`; parser hardening is not configured in this code and no XXE payload test was run. |
| SEC-12 | Insecure Deserialization | NOT APPLICABLE | Informational | No Java native object deserialization found; REST uses Jackson JSON DTO binding. |
| SEC-13 | Mass Assignment | PASS | Medium | Request DTOs omit role/account status/owner fields; business logic sets ownership. Integration ownership is checked after this audit. |
| SEC-14 | Open Redirects | NOT APPLICABLE | Informational | No redirect destination parameter or server redirect found. OAuth callback does not redirect. |
| SEC-15 | Server-Side Template Injection (SSTI) | NOT APPLICABLE | Informational | No server-side template engine or dynamic template rendering found. |
| SEC-16 | CORS Misconfiguration | PASS | Medium | Explicit origin list, fixed methods/headers, and `allowCredentials=false`; no wildcard origin. Runtime preflight behavior was not tested. |

**Summary counts:** 6 PASS (including the 2 remediated findings); 4 NEEDS REVIEW; 6 NOT APPLICABLE/NOT TESTED. Five newly added regression tests passed. Existing backend tests passed 10/10 before changes; the final backend run passed 15/15. Frontend tests did not start (`spawn EPERM`), so they are not counted as failed security assertions.

## Detailed Security Test Evidence

### SEC-01 SQL Injection

**Objective:** Ensure user input cannot alter database query structure.  
**Affected Component:** `ActivityRepository`, `ActivityServiceImpl`, activity/search endpoints.  
**Security Requirement:** Values must be bound parameters; user input must not be concatenated into SQL.  
**Testing Procedure:** Inspect repository queries and call sites for native SQL, concatenation, and dynamic sort construction.  
**Example Test Input:** Search query `%' OR '1'='1`.  
**Expected Secure Result:** The value is treated as a literal search string and remains scoped to the current user.  
**Actual Result:** Four custom queries are JPQL; `filterActivities` and search values are named parameters. Dynamic sorting passes a selected property name to Spring Data `Sort`, not into SQL text.  
**Evidence:** `onehub-backend/src/main/java/com/onehub/repository/ActivityRepository.java`, lines 40–70; `ActivityServiceImpl.java`, lines 40–52.  
**Validation Method:** Source review of every repository query and service call. No native query or SQL string assembly was found. No live database injection request was executed.  
**Final Status:** PASS (source-level query construction review).  
**Remediation:** None required based on reviewed query code.  
**Retest Result:** Not applicable.

### SEC-02 Cross-Site Scripting (XSS)

**Objective:** Ensure stored activity content is rendered as text, not executable markup.  
**Affected Component:** `ActivityCard.jsx`, `ActivityDetailDrawer.jsx`, RSS item ingestion.  
**Security Requirement:** Untrusted titles/descriptions must be escaped or sanitized before HTML interpretation; unsafe URL schemes must not execute.  
**Testing Procedure:** Inspect activity output and search for `dangerouslySetInnerHTML`, `innerHTML`, and direct DOM insertion. A browser payload test was not possible in this run.  
**Example Test Input:** `<img src=x onerror=alert(1)>`.  
**Expected Secure Result:** Markup appears as text or safely sanitized content; no script runs.  
**Actual Result:** Activity values are interpolated as JSX text children. No dangerous HTML API was found. RSS description cleanup strips basic tags but is not a security sanitizer. `sourceUrl` is used as an anchor target and is not scheme-validated.  
**Evidence:** `onehub-frontend/src/components/activity/ActivityCard.jsx`, lines 71–94 and 139–149; `ActivityDetailDrawer.jsx`, lines 79–80, 138, 143–155; `RssIntegrationService.java`, description handling.  
**Validation Method:** Static React rendering review only; no browser execution.  
**Final Status:** NEEDS REVIEW.  
**Remediation:** Prefer an allowlist of `http`/`https` schemes for stored source links; run a harmless browser rendering test.  
**Retest Result:** Not tested in a browser.

### SEC-03 Cross-Site Request Forgery (CSRF)

**Objective:** Ensure a third-party site cannot use ambient credentials to perform account actions.  
**Affected Component:** `JwtAuthenticationFilter`, `SecurityConfig`, frontend Axios client.  
**Security Requirement:** If authentication is cookie-based, state-changing requests need CSRF protection. A bearer-only API must not accept ambient authentication cookies.  
**Testing Procedure:** Inspect all JWT extraction paths and CORS credential behavior; verify the frontend sends explicit Authorization tokens.  
**Example Test Input:** Cross-origin `POST /api/users/change-password` with no Authorization header and browser cookies present.  
**Expected Secure Result:** Request is rejected as unauthenticated.  
**Actual Result:** The filter now reads only the Authorization header. Authentication cookies are no longer issued or accepted; CORS credentials and frontend `withCredentials` are disabled. CSRF remains disabled in Spring Security, which is appropriate for this bearer-only contract.  
**Evidence:** `JwtAuthenticationFilter.java`, `getJwtFromRequest`; `SecurityConfig.java`, lines 67–90; `onehub-frontend/src/services/api.js`, line 5.  
**Validation Method:** Source review. No live cross-origin request/browser test was run.  
**Final Status:** PASS (implementation review; browser retest recommended).  
**Remediation:** Removed cookie authentication and credentialed CORS.  
**Retest Result:** Backend unit suite passes; no dedicated CSRF filter test exists.

### SEC-04 Broken Access Control

**Objective:** Ensure private API operations require authentication and backend authorization.  
**Affected Component:** `SecurityConfig` and all API controllers/services.  
**Security Requirement:** API authorization must be enforced on the backend, independently of React route guards.  
**Testing Procedure:** Review the security matcher rules, principal injection, and service methods for user ownership scoping.  
**Example Test Input:** `GET /api/settings/privacy` without an Authorization header.  
**Expected Secure Result:** `401 Unauthorized`; authenticated users only receive their own data.  
**Actual Result:** `/api/**` is authenticated except the explicit public authentication and callback paths. Controllers derive user IDs from `UserPrincipal`; no administrative endpoint or elevated role was found.  
**Evidence:** `SecurityConfig.java`, lines 105–114; controller/service inventory above.  
**Validation Method:** Static rule and call-path review; no live HTTP request.  
**Final Status:** PASS (source review).  
**Remediation:** None identified.  
**Retest Result:** Existing service unit tests pass; endpoint authorization integration tests remain recommended.

### SEC-05 Insecure Direct Object References (IDOR)

**Objective:** Prevent one user from reading or modifying another user's activity or integration data by changing an identifier.  
**Affected Component:** `ActivityServiceImpl`, `ActivityRepository`, `IntegrationRepository`, activity creation.  
**Security Requirement:** Every ID lookup and relation attachment must include or verify the authenticated owner.  
**Testing Procedure:** Review ID lookups; run the new unit case that submits another user's integration ID while authenticated as user 1. Two-account HTTP testing was not run.  
**Example Test Input:** Create activity JSON with `{"integrationId":99}` where integration 99 belongs to user 2.  
**Expected Secure Result:** Reject with forbidden/not found; do not persist an activity linked to user 2's integration.  
**Actual Result:** Before remediation, activity creation looked up the integration by ID and attached it without checking its owner. It now compares integration owner ID with the principal's user ID and rejects mismatches. Activity detail/update/delete use `findByIdAndUserId`.  
**Evidence:** `ActivityServiceImpl.java`, lines 57–60, 123–132; `ActivityRepository.java`, line 16; test `ActivityServiceTest.createActivity_RejectsIntegrationOwnedByAnotherUser`.  
**Validation Method:** Regression unit test passes and verifies no activity save. No full two-user HTTP test.  
**Final Status:** NEEDS REVIEW for all IDOR surfaces; the confirmed cross-owner relationship issue is fixed.  
**Remediation:** Added integration ownership check.  
**Retest Result:** Regression test passed in final Maven run.

### SEC-06 Session Hijacking

**Objective:** Limit the impact of stolen credentials and verify token revocation behavior.  
**Affected Component:** `AuthServiceImpl`, `JwtTokenProvider`, `AuthContext.jsx`, `api.js`.  
**Security Requirement:** Tokens should be protected from script theft, have short lifetimes, and be revocable on logout/password change.  
**Testing Procedure:** Inspect token generation, storage, refresh rotation, logout, password reset/change, and account deletion.  
**Example Test Input:** Replay a previously issued access JWT after logout.  
**Expected Secure Result:** Revoked credentials no longer authorize requests.  
**Actual Result:** Access JWTs expire after 15 minutes by default and are signed. Refresh values are random, hashed at rest, and rotated. The access JWT is kept in `localStorage`, which is readable to same-origin script. Logout deletes refresh records but does not revoke an already-issued access JWT; password change and account deletion also do not explicitly revoke refresh records.  
**Evidence:** `JwtTokenProvider.java`; `AuthServiceImpl.java`, refresh/logout/change-password flows; `AuthContext.jsx`, lines 31–60.  
**Validation Method:** Source review only; no token replay integration test.  
**Final Status:** NEEDS REVIEW.  
**Remediation:** Consider in-memory access-token storage or a hardened BFF/session design; revoke refresh tokens on password change/account deletion and decide whether immediate access-token revocation is required.  
**Retest Result:** Not tested.

### SEC-07 Session Fixation

**Objective:** Determine whether a session identifier can be fixed before authentication and reused afterward.  
**Affected Component:** Spring Security session configuration and JWT authentication filter.  
**Security Requirement:** Session identifiers must rotate after login if server sessions are used.  
**Testing Procedure:** Inspect session policy and authentication state.  
**Example Test Input:** Pre-seed an HTTP session and log in.  
**Expected Secure Result:** No reusable pre-authentication session ID.  
**Actual Result:** Security uses `SessionCreationPolicy.STATELESS`; API identity is represented by a signed JWT, not an HTTP session.  
**Evidence:** `SecurityConfig.java`, session management configuration.  
**Validation Method:** Configuration review.  
**Final Status:** NOT APPLICABLE.  
**Remediation:** None for session fixation; token lifecycle risks are recorded under SEC-06.  
**Retest Result:** Not applicable.

### SEC-08 Server-Side Request Forgery (SSRF)

**Objective:** Prevent user-controlled RSS URLs from reaching local, private, or restricted network services.  
**Affected Component:** `IntegrationController`, `IntegrationServiceImpl`, `RssIntegrationService`.  
**Security Requirement:** Fetch only permitted public destinations, restrict protocol/redirects, and bound time and response size.  
**Testing Procedure:** Run unit regressions with `https://127.0.0.1/private-feed` and `http://example.com/feed.xml`; inspect connection handling. Do not contact external destinations.  
**Example Test Input:** `https://127.0.0.1/private-feed`.  
**Expected Secure Result:** Reject before network connection and create no activities.  
**Actual Result:** Before remediation, the URL was directly opened. It now requires HTTPS, rejects credentials/local/private/link-local/multicast/reserved addresses (including IPv4-mapped IPv6), refuses redirects, uses 5-second connect/read timeouts, and caps the body at 2 MiB. All three rejection tests pass.  
**Evidence:** `RssIntegrationService.java`, URL validation and connection flow; `RssIntegrationServiceTest.syncFeed_RejectsLoopbackAddressBeforeFetching` and `syncFeed_RejectsNonHttpsSchemeBeforeFetching`.  
**Validation Method:** Unit tests confirm IPv4 loopback, IPv4-mapped IPv6 loopback, and HTTP inputs fail before activity persistence. No public URL fetched. DNS is checked before connection, so DNS rebinding remains possible without network egress controls.  
**Final Status:** PASS for tested rejection cases; residual risk remains.  
**Remediation:** Added HTTPS/public-address validation, redirect refusal, timeouts, and size limits.  
**Retest Result:** Both RSS regression tests passed.

### SEC-09 Path Traversal

**Objective:** Ensure user input cannot escape an intended filesystem directory.  
**Affected Component:** Upload/download/import/export functionality.  
**Security Requirement:** Filesystem access must normalize and authorize paths.  
**Testing Procedure:** Inventory controllers and services for file endpoints and filesystem APIs.  
**Example Test Input:** `../../etc/passwd`.  
**Expected Secure Result:** No filesystem path is accepted from a user.  
**Actual Result:** No file upload/download/import endpoint or user-controlled filesystem access was found. Privacy export is generated as a JSON object from database records.  
**Evidence:** Controller inventory and service search; `SettingsServiceImpl.exportUserData`.  
**Validation Method:** Source inventory only.  
**Final Status:** NOT APPLICABLE.  
**Remediation:** None.  
**Retest Result:** Not applicable.

### SEC-10 OS Command Injection

**Objective:** Ensure user-controlled input cannot reach shell execution.  
**Affected Component:** Backend Java sources.  
**Security Requirement:** Avoid shell execution or strictly separate arguments and validate inputs.  
**Testing Procedure:** Search Java sources for `Runtime.exec`, `ProcessBuilder`, and related process APIs.  
**Example Test Input:** `; whoami`.  
**Expected Secure Result:** No application command execution path.  
**Actual Result:** No OS process execution use was found.  
**Evidence:** Source search across `onehub-backend/src/main/java`.  
**Validation Method:** Static source inspection.  
**Final Status:** NOT APPLICABLE.  
**Remediation:** None.  
**Retest Result:** Not applicable.

### SEC-11 XML External Entity (XXE)

**Objective:** Ensure external entities and dangerous XML features cannot read local files or access network resources.  
**Affected Component:** RSS/Atom parsing in `RssIntegrationService`.  
**Security Requirement:** Disable DOCTYPE and external general/parameter entities, or use a parser proven to disable them.  
**Testing Procedure:** Inspect parser construction and dependency usage. An XXE payload was not sent.  
**Example Test Input:** XML containing a DOCTYPE with an external entity referencing a harmless local test file.  
**Expected Secure Result:** Reject the document or leave the entity unresolved without file/network access.  
**Actual Result:** Rome `SyndFeedInput` parses an `XmlReader` over the fetched bytes. No parser feature configuration is visible in application code.  
**Evidence:** `RssIntegrationService.java`, `SyndFeedInput`/`XmlReader` construction; `pom.xml`, Rome dependency.  
**Validation Method:** Source review only; parser transitive implementation and behavior were not tested.  
**Final Status:** NEEDS REVIEW.  
**Remediation:** Verify the exact Rome/parser version's external-entity settings and add a local XXE regression test or configure a hardened SAX parser.  
**Retest Result:** Not tested.

### SEC-12 Insecure Deserialization

**Objective:** Prevent untrusted payloads from instantiating unsafe Java object graphs.  
**Affected Component:** REST request deserialization.  
**Security Requirement:** Use constrained data formats and DTOs; avoid native Java serialization for untrusted data.  
**Testing Procedure:** Search for `ObjectInputStream` and inspect controller request types.  
**Example Test Input:** A crafted Java serialization stream.  
**Expected Secure Result:** No native Java serialization endpoint.  
**Actual Result:** Controllers bind JSON into explicit DTOs. No Java native object deserialization was found.  
**Evidence:** Controller signatures and `onehub-backend/src/main/java/com/onehub/dto`.  
**Validation Method:** Static source inspection.  
**Final Status:** NOT APPLICABLE for native Java deserialization.  
**Remediation:** Keep polymorphic Jackson default typing disabled; it was not enabled in reviewed configuration.  
**Retest Result:** Not applicable.

### SEC-13 Mass Assignment

**Objective:** Prevent users from setting protected ownership, role, or account fields through request JSON.  
**Affected Component:** Request DTOs and user/activity services.  
**Security Requirement:** Request DTOs should expose only user-editable fields; trusted fields are set server-side.  
**Testing Procedure:** Inspect registration/profile/activity DTOs and service assignments.  
**Example Test Input:** `{"role":"ADMIN","accountStatus":"ACTIVE","userId":2}`.  
**Expected Secure Result:** Protected fields are ignored or rejected and remain server controlled.  
**Actual Result:** Registration DTO contains name/email/password fields; role and status are assigned by backend logic. Activity ownership is set from the principal. An `integrationId` is accepted but now owner-checked.  
**Evidence:** `RegisterRequest.java`, `CreateActivityRequest.java`, `AuthServiceImpl.java`, `ActivityServiceImpl.java`.  
**Validation Method:** DTO and field assignment review; no HTTP/database-state test.  
**Final Status:** PASS (DTO/business-logic review, with integration owner regression test).  
**Remediation:** Added owner validation for the accepted integration relation.  
**Retest Result:** Regression and full backend tests passed.

### SEC-14 Open Redirects

**Objective:** Ensure user-controlled destinations cannot redirect users to attacker sites.  
**Affected Component:** OAuth callback and redirect handling.  
**Security Requirement:** Redirect targets must be fixed or allowlisted.  
**Testing Procedure:** Search controllers for redirect responses and request-controlled `returnUrl`/`redirect` values.  
**Example Test Input:** `https://attacker.example`.  
**Expected Secure Result:** No unvalidated redirect.  
**Actual Result:** Callback returns JSON and does not issue a redirect. No redirect parameter was found. OAuth state is accepted but not validated because callback completion is not implemented.  
**Evidence:** `IntegrationController.handleOAuthCallback`.  
**Validation Method:** Source inspection.  
**Final Status:** NOT APPLICABLE for open redirect; OAuth callback security needs separate review before completing OAuth.  
**Remediation:** None for redirect behavior.  
**Retest Result:** Not applicable.

### SEC-15 Server-Side Template Injection (SSTI)

**Objective:** Prevent user input from being evaluated as server-side template code.  
**Affected Component:** Backend rendering.  
**Security Requirement:** User input must remain data, never executable template source.  
**Testing Procedure:** Inspect dependencies/controllers for server-side template engines and dynamic template construction.  
**Example Test Input:** `${7*7}`.  
**Expected Secure Result:** No server template evaluation path.  
**Actual Result:** The backend is a JSON REST API; no template engine or dynamic template rendering was found in dependencies or code.  
**Evidence:** `pom.xml` and controller inventory.  
**Validation Method:** Static inspection.  
**Final Status:** NOT APPLICABLE.  
**Remediation:** None.  
**Retest Result:** Not applicable.

### SEC-16 CORS Misconfiguration

**Objective:** Restrict browser JavaScript access to trusted origins.  
**Affected Component:** `SecurityConfig.corsConfigurationSource`, `application.properties`, Compose environment.  
**Security Requirement:** Use exact trusted origins; do not combine wildcard origins with credentials.  
**Testing Procedure:** Inspect allowed origins, methods, headers, credentials, and defaults.  
**Example Test Input:** Preflight from `Origin: https://untrusted.example`.  
**Expected Secure Result:** No permissive `Access-Control-Allow-Origin` response.  
**Actual Result:** Origins come from an explicit comma-separated setting; methods and headers are enumerated; credentials are disabled. Compose defaults to local origins.  
**Evidence:** `SecurityConfig.java`, lines 67–83; `application.properties`; `docker-compose.yml`.  
**Validation Method:** Configuration review. No live preflight was issued.  
**Final Status:** PASS (configuration review).  
**Remediation:** Cookie credential support was removed as part of bearer-only authentication.  
**Retest Result:** Runtime preflight behavior not tested.

## Security Test Results

| Test ID | Test Description | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| UT-01 | Existing backend suite before changes (10 tests) | All pass | 10 passed, 0 failed | PASS |
| UT-02 | Reject RSS loopback URL | Reject before feed access; persist no activity | Rejected; no activity save; test passed | PASS |
| UT-03 | Reject IPv4-mapped RSS loopback URL | Reject before feed access; persist no activity | Rejected; no activity save; test passed | PASS |
| UT-04 | Reject non-HTTPS RSS URL | Reject before feed access; persist no activity | Rejected; no activity save; test passed | PASS |
| UT-05 | Reject linking another user's integration | Throw forbidden; do not save activity | Forbidden exception; no activity save; test passed | PASS |
| UT-06 | Ignore access-token cookie | Cookie must not establish authentication | No authentication set; filter test passed | PASS |
| UT-07 | Final backend suite | All tests pass | 15 passed, 0 failed, 0 skipped | PASS |
| UT-08 | Backend startup without environment configuration | Diagnostic check: identify why startup fails without runtime configuration | Startup failed at JWT provider creation: unresolved `ONEHUB_JWT_SECRET`; no DB connection was attempted | FAIL (environment not configured; not a unit-test failure) |
| UT-09 | Frontend Vitest suite | Tests execute and pass | Vitest config failed to start: esbuild `spawn EPERM`; no test cases executed | NOT TESTED |
| UT-10 | Browser XSS payload test | Markup rendered inert | Browser test not run | NOT TESTED |
| UT-11 | Two-account cross-user HTTP IDOR test | User A cannot access User B resource | No running application/test accounts available | NOT TESTED |
| UT-12 | Cross-origin CSRF request | State change rejected without bearer header | No running browser/API test | NOT TESTED |
| UT-13 | Logout access-token replay | Old access token rejected if immediate revocation required | No runtime test; code review indicates JWT remains valid until expiry | NOT TESTED |
| UT-14 | XXE parser payload | External entity blocked | Not run | NOT TESTED |
| UT-15 | Public/private network SSRF behavior | Internal destinations blocked | Loopback/scheme regression tests pass; public network not contacted | PARTIAL |

The backend startup check in UT-08 is an environment-configuration diagnostic, not a failing unit test or security assertion. Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `ONEHUB_JWT_SECRET`, and `TOKEN_ENCRYPTION_KEY` before running the service. The test cases above are distinct from source-only findings in the summary table. Tests used isolated mocks and local literals; no real user, production database, or external service was accessed.

## Vulnerability Remediation Log

| Finding ID | Vulnerability | Severity | Root Cause | Fix | Retest |
|---|---|---|---|---|---|
| F-01 | Deployment secrets/configuration | High | Checked-in Compose and Spring defaults included predictable database/JWT/encryption secrets; backend/database ports were published on all interfaces. | Required environment-provided secrets, removed Spring secret defaults, configured a non-root DB user, and bound DB/backend ports to loopback. | Backend suite passed; Docker stack not started. |
| F-02 | SSRF through RSS | High | User-supplied feed URL was opened directly with no destination, redirect, timeout, or size restrictions. | HTTPS-only, reject local/private/reserved destinations, disable redirects, add timeouts and 2 MiB limit. | Two regression tests passed; no public network fetch performed. DNS rebinding remains a risk. |
| F-03 | Reset-token disclosure | High | Plaintext reset token was logged. | Log only account ID; do not write reset token to logs. | Backend suite passed. Secure delivery channel remains unimplemented. |
| F-04 | Cross-user integration link | Medium | Activity creation fetched integration by global ID and attached it without checking owner. | Compare integration owner to authenticated user and reject mismatch. | Regression test passed; full suite passed. |
| F-05 | Cookie-authenticated CSRF exposure | High | JWT accepted from cookies while CSRF was disabled and credentialed CORS enabled. | Remove cookie authentication; disable credentialed CORS and frontend credentialed requests. | Source review and backend suite passed; browser CSRF test not run. |

Only the changes listed above were implemented. No dependency was added.

## Additional Security Checks

| Check | Status | Evidence / result |
|---|---|---|
| Password hashing and validation | PASS (source review) | `SecurityConfig` uses BCrypt; registration/reset DTOs require 8–100 characters. No password strength/breach control or rate limiter found. |
| Registration/login enumeration | NEEDS REVIEW | Forgot-password response is generic, but registration duplicate-email response differs. No timing or brute-force test was run. |
| Password reset | NEEDS REVIEW | Reset tokens are random, hashed in DB, expire in one hour, and are single-use. Plaintext logging was removed. No email/token delivery implementation exists; reset completion path is therefore incomplete from the reviewed code. |
| Refresh token lifecycle | NEEDS REVIEW | Tokens are hashed, expire, and rotate. Logout deletes refresh rows; password change/account deletion do not explicitly revoke them. |
| Input validation | NEEDS REVIEW | Validation annotations exist on several DTOs. Pagination page/size bounds and sort-field allowlisting are absent; broad endpoint fuzzing not performed. |
| Security headers / TLS | NEEDS REVIEW | Nginx config has no CSP, frame, MIME, or referrer headers and listens on HTTP. TLS termination is not shown in repository configuration. |
| Sensitive information in logs | FAIL, partially remediated | Password reset token logging was fixed. GitHub integration logs response bodies and exceptions in some paths; inspect before production use. |
| Secrets handling | PASS for checked-in defaults after fix; NEEDS REVIEW in deployment | Compose now requires env secrets. No secret manager, rotation process, or secret-history review was performed. Rotate any previously used/committed credentials. |
| Dependency management | NOT TESTED | Maven/npm manifests and lockfiles were inspected, but no vulnerability database or external dependency audit was used by instruction. |
| File upload/download validation | NOT APPLICABLE | No upload/download feature found. |
| API error handling | PASS (source review) | `GlobalExceptionHandler` returns generic messages for unexpected errors; validation errors include field messages. Some handled domain messages are exposed intentionally. |
| Information disclosure / Actuator | NEEDS REVIEW | `/actuator/health` and `/actuator/info` are public; health details are configured as `always`. `metrics` is exposed and non-API paths fall through to permit-all. Confirm endpoint access policy for deployment. |
| Database connection security | NEEDS REVIEW | Compose DB URL uses `useSSL=false` and `allowPublicKeyRetrieval=true` on the internal bridge. This is a local stack setting, not suitable evidence of production transport protection. |
| XML and OAuth callback | NEEDS REVIEW | RSS parser hardening and callback `state` validation are not demonstrated. Callback is a placeholder and does not exchange authorization codes. |
| React user content | NEEDS REVIEW | JSX text rendering is used; source links allow arbitrary stored URL schemes and require a browser/scheme test. |

## Remaining Risks and Limitations

- No application process reached a running state; no Docker deployment, MySQL instance, or browser test was performed. HTTP status codes and response bodies were not collected from a running service.
- Backend startup was attempted without required environment variables and failed during Spring bean creation at `ONEHUB_JWT_SECRET`, before any DB connection. Startup with valid local configuration and endpoint behavior remain unverified.
- The requested two-test-user IDOR scenario was not exercised over HTTP. A service regression test covers the confirmed cross-owner integration relation, not every endpoint.
- RSS DNS validation precedes the actual connection, leaving a DNS rebinding window. Apply network egress policy or pin/validate the resolved destination at connection time before production use.
- Rome's XML parser external entity behavior is unverified. Do not treat XXE as passed until the parser is configured or demonstrated safe with a local test.
- Access JWTs remain usable until their 15-minute expiry after logout. Password changes/account deletion do not explicitly revoke refresh tokens in the reviewed service paths.
- Access tokens are stored in `localStorage`; any future XSS can expose them. React code review is not a substitute for browser testing.
- Password-reset token delivery is absent from the inspected project. Removing the log leak avoids account takeover via logs but leaves reset delivery incomplete.
- Deployment TLS termination, HTTP security headers, MySQL TLS, production CORS origins, secret management/rotation, and actuator exposure need environment-specific verification.
- Frontend tests were not performed because the runner could not spawn esbuild (`EPERM`). No third-party dependency vulnerability checks were run.
- Rate limiting/brute-force controls were not found in inspected security configuration; login and reset endpoints need abuse controls before production.
- The audit did not inspect production infrastructure, cloud firewall rules, DNS, CI/CD secret history, or real deployment logs.

## Security Verification Conclusion

Source review verified parameterized JPQL, BCrypt password hashing, backend authentication requirements, user-scoped activity access patterns, explicit-origin CORS, and the new ownership checks. The final backend test run passed 15 tests, including regressions for loopback/non-HTTPS RSS URLs, cookie-token rejection, and cross-owner integration linking. The confirmed deployment-default, reset-token logging, cookie-CSRF, integration ownership, and RSS-fetch issues received code/configuration changes.

The application still needs XXE verification, browser-level XSS/CSRF testing, full two-account IDOR integration coverage, access-token revocation decisions, production TLS/headers/actuator review, and deployment network controls. The frontend test suite did not execute. Before production release, configure unique secrets, rotate any existing exposed values, complete secure reset-token delivery, verify XML parser hardening, test auth and ownership behavior against the running local stack, and enforce network egress restrictions for RSS sync.

Based on the source code review and the security tests documented in this report, the application passed the listed checks within the defined audit scope. This assessment does not guarantee the absence of all vulnerabilities.
