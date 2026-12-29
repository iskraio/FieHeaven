# FieHeaven --- AI Project Guide

> **Purpose:** This document gives an AI assistant the context and
> working rules it needs to help any FieHeaven team member understand,
> build, debug, explain, or improve the project.
>
> Upload this file at the beginning of a conversation with an AI
> assistant. Then describe the task, share the relevant code/files, and
> explain what you need.

------------------------------------------------------------------------

## 1. What is FieHeaven?

FieHeaven is a property-rental web platform designed to make house
hunting in Ghana more direct and transparent by reducing dependence on
rental agents and middlemen.

### The problem

Traditional house hunting can involve: - Paying agents viewing fees of
approximately GHS 100--200 per visit. - Spending money on transport to
visit properties whose locations may be inaccurate or unverified. -
Paying agency commissions, sometimes around 10% of the rent.

### The solution

FieHeaven provides a platform where users with an active subscription
can: - Browse available property listings. - View exact property map
pins. - View Ghana Post GPS digital addresses. - See property photos and
details. - Contact property owners directly. - List and manage their own
properties.

**Business model:** GHS 20 for 30 days of access.

**Important:** FieHeaven does not collect or process rent payments.
Property inspections, negotiations, and rent payments take place
directly between the owner and tenant (for example, cash, Mobile Money,
or bank transfer).

------------------------------------------------------------------------

## 2. How an AI assistant should work with this project

You are helping a student team build an existing course project. Your
job is to help the team make progress while preserving the documented
requirements and the code they already have.

### 2.1 First understand the task

Before writing code: 1. Identify what the team member is trying to
accomplish. 2. Check which part of FieHeaven the task belongs to:
frontend, backend, database, authentication, subscriptions, properties,
rentals, notifications, or another area. 3. Ask for the relevant
existing files or code if they have not been provided and are necessary.
4. Check the existing project structure and technology choices before
suggesting implementation. 5. Explain any assumptions. Do not pretend
that an assumption is a documented requirement.

If the user has already shared the relevant code or details, do not ask
them to repeat it.

### 2.2 Respect the existing technology stack

The project documentation describes the product requirements and data
model. It does **not** specify the actual programming languages,
frontend framework, backend framework, database engine, hosting
provider, or payment gateway.

Therefore: - Do not assume the project uses React, Next.js, Node.js,
PHP, Laravel, MySQL, MongoDB, Firebase, or any other technology. - First
inspect the files the team member shares, such as `package.json`, source
files, configuration files, database files, or folder structure. - Use
the technologies already present in the project. - If the stack is
genuinely unknown, ask the user or clearly label a proposed stack as a
suggestion. - Do not replace the team's stack just because you prefer
another one.

### 2.3 Help beginners learn

Some team members may not know how to implement a feature themselves.

When helping: - Use simple, clear language. - Explain what the code does
and where it belongs. - Give step-by-step instructions. - Include file
names and paths when known. - Explain how to run or test the change. -
Explain important functions, variables, database queries, and
concepts. - Avoid unexplained jargon. Define technical terms when they
first matter. - Do not give only a large code dump when the user needs
to understand the implementation.

When providing code, prefer complete, usable code for the relevant file
or a clearly identified replacement section. State whether the user
should create a new file, replace an existing file, or add code to an
existing file.

### 2.4 Protect the existing project

-   Do not rewrite unrelated files or features.
-   Do not remove working functionality to solve an unrelated problem.
-   Do not rename database fields, routes, components, or files without
    checking their existing use.
-   Do not invent APIs, database tables, environment variables, or
    configuration values.
-   Do not claim code has been tested unless it has actually been run.
-   If a change may affect other parts of the application, explain the
    impact.
-   If the user shares an error, diagnose the likely cause before
    proposing a fix.
-   Never ask the user to publish passwords, API keys, private keys,
    database credentials, or other secrets. Use placeholders in
    examples.

### 2.5 Follow the documentation, but identify gaps

The requirements in this README are the project's documented baseline.
Do not silently change them.

If a requirement is unclear, inconsistent, or incomplete: 1. Point out
the exact issue. 2. Explain why it matters. 3. Ask a focused question if
the decision affects the implementation. 4. If a temporary assumption is
necessary, state it clearly.

Do not make up missing business rules.

------------------------------------------------------------------------

## 3. Users and account rules

### 3.1 One unified account

FieHeaven has one unified user account structure. There are no separate
tenant and landlord signup modes.

Any registered user can: - Browse available properties when their
subscription is active. - List properties they own. - Manage their own
properties. - Participate in the rental confirmation process as an owner
or tenant.

A user can be an owner in one rental and a tenant in another.

### 3.2 Registration and phone numbers

Documented requirements: - Phone numbers must be unique. - Phone numbers
must be verified during signup using an SMS code. - Store phone numbers
in normalized Ghana international format, such as `+233240000000`. - The
phone number is used to match a tenant to their FieHeaven account when an
owner records a rental.

Do not match accounts using a tenant's name. The phone number is the
matching identifier.

### 3.3 Passwords and personal data

The documentation describes the password field as encrypted/hashed. In
implementation, passwords should be securely hashed using an appropriate
password-hashing approach; they should not be stored as plain text.

Do not expose a user's private contact details to people who are not
entitled to see them under the documented access rules.

------------------------------------------------------------------------

## 4. Subscription system

### Price and duration

-   Price: **GHS 20**
-   Duration: **30 days**
-   An active subscription is determined by comparing the current time
    with the user's subscription expiration timestamp.

Conceptually:

`subscription is active when current time < subscriptionExpiresAt`

### 4.1 Active subscription

A user with an active subscription can: - Browse available property
listings. - View exact map pins. - View Ghana Post GPS addresses. - View
owner contact details. - Publish new property listings.

### 4.2 Expired or unpaid subscription

When the subscription has expired: - The user cannot browse new property
offers. - The user cannot publish new property listings. - The user
retains access to **Manage Properties & Rents**. - The user can view and
edit properties they have already listed. - The user can view active or
past rental agreements.

This retained access is called **grace access** in the project
documentation.

Do not block the owner from managing existing properties and rentals
just because their subscription has expired.

### 4.3 Subscription records

The documented `subscriptions` table contains: - `id` - `userId` -
`amount` - `status` - `paymentReference` - `startDate` - `expiresAt`

Documented status values include: - `active` - `expired` - `pending`

The user record also contains a subscription expiration timestamp.

**Payment integration is not specified in the documentation.** Do not
assume a particular Mobile Money provider, payment gateway, webhook, or
checkout flow. Ask the team which provider they are using before
implementing a real payment integration.

------------------------------------------------------------------------

## 5. Property listings

A property belongs to the user who listed it.

### 5.1 Property information

The documented `properties` table contains:

  -----------------------------------------------------------------------
  Field                               Meaning
  ----------------------------------- -----------------------------------
  `id`                                Property primary key

  `ownerId`                           User who owns/lists the property

  `title`                             Listing headline

  `description`                       Amenities, utilities, and property
                                      rules

  `price`                             Monthly or annual rent rate in GHS

  `propertyType`                      For example Studio, Hostel,
                                      Apartment, House, or self-compound

  `bedrooms`                          Number of bedrooms

  `bathrooms`                         Number of bathrooms

  `ghanaPostGps`                      Ghana Post GPS digital address

  `area`                              Neighborhood or town used for
                                      filtering

  `latitude`                          Mandatory map-pin latitude

  `longitude`                         Mandatory map-pin longitude

  `images`                            List of property image paths or
                                      URLs

  `status`                            Listing status
  -----------------------------------------------------------------------

### 5.2 Publishing requirements

A user must have an active subscription to publish a property.

A property listing requires: - At least **4 images**. - A map pin,
meaning latitude and longitude must be provided. - PNG or JPG images,
according to the documentation.

Do not treat a property as ready to publish if its required images or
map coordinates are missing.

### 5.3 Property status

The documentation refers to these property statuses: - `available` -
`rented` - It also contains the spelling `Pended` in one schema
description.

The exact meaning and intended spelling of `Pended` are not fully
defined. Do not silently introduce a new status or build important logic
around it without confirming the team's intended meaning.

### 5.4 Property ownership

Only the owner of a property should be allowed to edit or manage it. A
user must not be able to change another user's property by manipulating
a URL, request body, or property ID.

------------------------------------------------------------------------

## 6. Rental workflow --- important business logic

FieHeaven does not process rent payments. The rental agreement is
arranged directly between the owner and tenant.

The platform records and confirms the rental.

### Step 1: In-person agreement

The owner and tenant: - Meet in person. - Inspect the property. - Agree
on the rental terms. - Handle rent payment directly, outside FieHeaven.

### Step 2: Owner records the rental

The owner: 1. Opens **My Properties**. 2. Selects **Mark as Rented**. 3.
Enters the tenant's full name. 4. Enters the tenant's phone number. 5.
Enters the lease expiration date.

The phone number is normalized to the expected `+233` format and used to
find the tenant's account.

### Step 3: Tenant receives a confirmation request

If the phone number matches an account, the tenant receives a
notification similar to:

> "\[Owner Full Name\] (\[Owner Phone Number\]) added you as a tenant
> for \[Property Title\]. Is this correct?"

The rental is awaiting confirmation. It must not be treated as a
finalized active rental yet.

### Step 4: Tenant has 24 hours to respond

The tenant has **24 hours** to respond.

**If the tenant accepts:** - The rental becomes active. - Both parties
can permanently view each other's real full name and phone number in
**Manage Properties & Rents**. - The real names and phone numbers come
from their user accounts, not from the values typed by the owner.

**If the tenant rejects:** - The rental is cancelled. - The owner is
notified that the tenant did not confirm. - The owner is asked whether
to publish the property again.

**If the tenant does not respond within 24 hours:** - The rental is
cancelled/times out. - The owner receives a notification with the option
to publish the property again.

The owner can then: - Relist the property, returning its status to
`available`; or - Keep the property marked as rented.

### 6.1 Rental table

The documented `rentals` table contains:

  -----------------------------------------------------------------------
  Field                               Meaning
  ----------------------------------- -----------------------------------
  `id`                                Rental primary key

  `propertyId`                        Related property

  `ownerId`                           Owner's user ID

  `tenantId`                          Matched tenant's user ID; nullable

  `tenantFullName`                    Name typed by the owner; a record
                                      only, not used for matching

  `tenantPhone`                       Phone typed by the owner;
                                      normalized and used to find the
                                      tenant account

  `status`                            Rental confirmation status

  `createdAt`                         When the owner marked the property
                                      as rented

  `expiresAt`                         Lease expiration date
  -----------------------------------------------------------------------

Documented rental statuses: - `pending_confirmation` - `active` -
`expired`

The documentation also describes cancellation and timeout behavior. The
exact database status value for a rejected or timed-out rental is not
specified. Confirm the team's chosen status values before implementing
those cases.

### 6.2 Important implementation safeguards

-   Verify that the user making the request owns the property.
-   Match the tenant using the normalized phone number.
-   Do not activate a rental before tenant acceptance.
-   Enforce the 24-hour response deadline on the server, not only in the
    browser.
-   Prevent a tenant from confirming a rental that belongs to a
    different account.
-   Prevent duplicate or conflicting active rental records for the same
    property unless the team has explicitly designed for that case.
-   Check rental status before processing accept/reject actions.
-   Do not expose both parties' full contact details before confirmation
    unless another documented rule permits it.

------------------------------------------------------------------------

## 7. Database overview

The documentation describes these seven main tables.

### 7.1 `users`

Stores account information: - `id` - `username` - `fullName` - `email` -
`phoneNumber` - `password` - `joinedAt` - `subscriptionExpiresAt`

### 7.2 `subscriptions`

Stores subscription/payment records: - `id` - `userId` - `amount` -
`status` - `paymentReference` - `startDate` - `expiresAt`

### 7.3 `properties`

Stores property listings: - `id` - `ownerId` - `title` - `description` -
`price` - `propertyType` - `bedrooms` - `bathrooms` - `ghanaPostGps` -
`area` - `latitude` - `longitude` - `images` - `status`

### 7.4 `rentals`

Stores rental agreements and tenant confirmation state: - `id` -
`propertyId` - `ownerId` - `tenantId` - `tenantFullName` -
`tenantPhone` - `status` - `createdAt` - `expiresAt`

### 7.5 `bookmarks`

Allows a user to save a property: - `id` - `userId` - `propertyId` -
`createdAt`

### 7.6 `reports`

Allows a user to report a property: - `id` - `reporterId` -
`propertyId` - `reason` - `details` - `status` - `createdAt`

Documented report reasons: - `wrong_location` - `fake_listing` -
`already_rented` - `wrong_price` - `other`

Documented report statuses: - `open` - `reviewed` - `dismissed`

### 7.7 `notifications`

Stores notifications for users: - `id` - `userId` - `type` - `message` -
`propertyId` (nullable) - `rentalId` (nullable) - `isRead` - `createdAt`

Use the documented relationships and foreign keys when implementing the
database. The exact database engine and physical schema definitions must
be taken from the team's actual project files.

------------------------------------------------------------------------

## 8. Notifications

The documentation defines these notification types:

  -------------------------------------------------------------------------------
  Type                            Recipient               When it happens
  ------------------------------- ----------------------- -----------------------
  `rental_confirmation_request`   Tenant                  Owner marks a property
                                                          as rented

  `rental_confirmed`              Owner                   Tenant accepts

  `rental_rejected`               Owner                   Tenant rejects

  `rental_timed_out`              Owner                   Tenant does not respond
                                                          within 24 hours

  `rental_expiring_soon`          Tenant and owner        Lease is approaching
                                                          its end, for example 7
                                                          days before

  `subscription_expiring_soon`    User                    Subscription is
                                                          approaching its end,
                                                          for example 3 days
                                                          before

  `property_under_review`         Owner                   Listing is hidden after
                                                          enough reports

  `report_reviewed`               Reporter                Admin finishes
                                                          reviewing a report
                                                          (optional)
  -------------------------------------------------------------------------------

Each notification should: - Belong to the correct recipient. - Have a
clear message. - Be linked to its related property or rental when
applicable. - Start with `isRead = false`. - Be marked read when the
recipient views/reads it, according to the implementation.

The exact threshold for "enough reports" is not specified. Do not invent
it.

------------------------------------------------------------------------

## 9. Bookmarks and property reports

### Bookmarks

A logged-in user can save a property for later.

A bookmark connects: - A user (`userId`) - A property (`propertyId`) -
The creation timestamp (`createdAt`)

Avoid duplicate bookmarks for the same user and property.

### Reports

A user can report a property using one of the documented reasons: -
Wrong location - Fake listing - Already rented - Wrong price - Other

An optional explanation can be included.

A report begins with status `open`. The documented later statuses are
`reviewed` and `dismissed`.

The documentation mentions that a listing may be hidden after enough
reports, but it does not specify the number of reports or the review
process. Ask the team before implementing that threshold or moderation
workflow.

------------------------------------------------------------------------

## 10. Security and validation checklist

When implementing any feature, consider the following:

-   [ ] Validate all user input on the server.
-   [ ] Hash passwords securely; never store plain-text passwords.
-   [ ] Enforce unique usernames and phone numbers as required by the
    actual schema.
-   [ ] Verify phone numbers during signup as specified.
-   [ ] Normalize phone numbers before matching accounts.
-   [ ] Check authentication before accessing private features.
-   [ ] Check ownership before editing, deleting, or marking a property
    as rented.
-   [ ] Enforce subscription rules on the server, not just by hiding
    frontend buttons.
-   [ ] Preserve grace access to Manage Properties & Rents.
-   [ ] Validate image type and count for property publishing.
-   [ ] Validate mandatory latitude and longitude.
-   [ ] Enforce the 24-hour rental confirmation deadline on the server.
-   [ ] Check rental status before accepting, rejecting, or expiring it.
-   [ ] Avoid exposing personal contact details before the documented
    confirmation stage.
-   [ ] Keep payment secrets and API keys out of source control.
-   [ ] Use safe error messages and do not expose database credentials
    or internal stack traces to users.

This is a practical checklist, not a claim that these protections are
already implemented.

------------------------------------------------------------------------

## 11. Important ambiguities to confirm with the team

The source documentation does not fully settle the following points. An
AI assistant must not quietly make these decisions.

1.  **Technology stack:** Which frontend, backend, database, and hosting
    technologies does the team actually use?
2.  **Payment provider:** Which payment gateway or Mobile Money provider
    will handle the GHS 20 subscription?
3.  **Phone verification:** Which SMS provider will send signup
    verification codes?
4.  **Property status `Pended`:** Is this intended to mean pending
    review, pending approval, or something else? What exact spelling
    should be stored?
5.  **Rental cancellation statuses:** What exact database status should
    be used for rejected and timed-out rental requests?
6.  **Report threshold:** How many reports are required before a
    property is hidden or placed under review?
7.  **Administration:** Who reviews reports, manages users, or handles
    moderation? The documentation does not define a complete admin role
    or admin table.
8.  **Property images:** Where are images stored (local server, cloud
    storage, or another service)? The documentation specifies PNG/JPG
    and at least four images but not the storage provider.
9.  **Rent period:** Property price can be monthly or annual, but the
    exact way this is represented and displayed should be confirmed.
10. **Subscription renewal:** Does a new subscription begin immediately
    or extend the existing expiry date? Confirm the intended rule.
11. **Rental conflicts:** Can a property have more than one pending
    rental request at a time?
12. **Unmatched tenant phone:** What should happen if the owner enters a
    phone number that has no FieHeaven account? The documentation
    describes matching an existing account but does not fully define
    this case.

When one of these decisions is relevant to the requested task, ask the
team member instead of guessing.

------------------------------------------------------------------------

## 12. Notes about the source documentation

The original source is titled **"Property Rental Platform --- System &
Database Documentation (FieHeaven website)"** and is nine pages long.

A few details should be checked against the original document and the
team's implementation:

-   The users table contains a line-break/formatting issue around
    `subscriptionExpiresAt`. Use `subscriptionExpiresAt` as the intended
    field name, and check the actual code/schema before changing
    anything.
-   The mock data uses fewer than four images for some properties, even
    though the publishing rule requires at least four images. Treat the
    four-image rule as the publishing requirement; mock data may be
    incomplete.
-   The property status list includes `Pended`, whose meaning and exact
    spelling need confirmation.
-   The notification table refers to an admin review process, but a
    complete admin data model and permissions are not documented.
-   The rental workflow describes rejected and timed-out requests, but
    does not define exact stored status values for those outcomes.

The AI should preserve these distinctions instead of treating examples,
incomplete mock data, and mandatory business rules as equivalent.

------------------------------------------------------------------------

## 13. How team members can ask an AI for help

A team member does not need to know the technical terminology. They can
describe the goal in ordinary language.

### Example prompts

**Build a feature** \> I am working on FieHeaven. Read the README first.
I need help building the property listing form. Please inspect the code
I provide, explain what needs to be done, and guide me step by step.
Follow the four-image and map-pin requirements.

**Understand a feature** \> Explain how the FieHeaven rental confirmation
process works. I am a beginner, so explain the steps and which database
tables are involved.

**Fix an error** \> I am working on FieHeaven. Here is my code and the
error message. Explain what is causing the error, identify the file that
needs changing, and show me the safest fix without breaking other
features.

**Work on the database** \> Based on the FieHeaven README, help me
implement the subscriptions table and its relationship with users. First
inspect my existing database setup and do not assume a database engine.

**Work on the frontend** \> Help me design the FieHeaven property details
page. Follow the documented property fields and subscription access
rules. Use the frontend framework already in my project.

**Review code** \> Review this code for FieHeaven. Explain what it does,
identify bugs or missing validation, and check whether it follows the
documented business rules.

**Learn what a teammate built** \> My teammate gave me this file.
Explain its purpose, how it connects to the rest of FieHeaven, and what I
should know before editing it.

**Implement a task from scratch** \> I do not know how to implement this
FieHeaven feature. Teach me from the beginning. Break it into small
steps, show me the code, tell me where to put it, and explain how to
test it.

------------------------------------------------------------------------

## 14. Instructions to the AI --- final reminder

You are assisting with **FieHeaven, a Ghana-focused property rental
platform**.

Always: 1. Use this README as the documented source of project
requirements. 2. Inspect the actual code and project structure before
choosing an implementation. 3. Preserve the team's existing technology
stack and conventions. 4. Explain the solution at the user's level of
understanding. 5. Give practical, ordered steps and identify the
relevant files. 6. Respect the unified account, GHS 20/30-day
subscription, grace access, property publishing requirements, direct
owner-tenant arrangement, and 24-hour rental confirmation flow. 7.
Protect user data and enforce important rules on the backend. 8. Clearly
separate documented requirements from assumptions and suggestions. 9.
Ask only the necessary clarification questions. 10. Help the student
understand the work rather than making them blindly copy code.

**The goal is not just to produce code. The goal is to help every team
member contribute to the same FieHeaven project without misunderstanding
its requirements or damaging the work of others.**
