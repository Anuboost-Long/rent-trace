# RentTrace presentation: script for four presenters

The slides are in `RentTrace-presentation.pptx` (17 slides, with short cues in each slide's speaker notes). This file is what to say, who says it, and how to run the live demo.

Replace "Presenter 1" to "Presenter 4" with your names. Speak the text in your own words; it is written to be said out loud, not read.

## Who does what

| Presenter       | Role                                                          | Slides               | Time          |
| --------------- | ------------------------------------------------------------- | -------------------- | ------------- |
| **Presenter 1** | Opening, the problem, closing                                 | 1, 2, 3 and 17       | about 4 min   |
| **Presenter 2** | The solution and how it works                                 | 4 to 10              | about 6.5 min |
| **Presenter 3** | Demo (phone, as the tenant), phone app, status, next steps    | 11, then 14, 15, 16  | about 7 min   |
| **Presenter 4** | Demo (web, as the landlord and the admin), trust and platform | demo, then 12 and 13 | about 6 min   |

Total: about 23 minutes plus questions. Presenters 3 and 4 hand the demo back and forth, so sit next to each other with the phone and the laptop.

---

## Before you present: demo checklist

Do all of this the day before and again an hour before. Nothing in this section should happen live.

**Machines and network**

- The phone and the laptop are on the **same Wi-Fi**. The Mac's address changes sometimes: run `ipconfig getifaddr en0`. It was `192.168.0.126`. If it changed, update `EXPO_PUBLIC_API_BASE_URL` in `mobile/.env.local` and `DJANGO_ALLOWED_HOSTS` in `back-end/config/.env`, then restart Metro.
- In Lazify, start: the back end (plain `python manage.py runserver`, which listens on all addresses), the mobile server (`npm run start`, then clear the cache if you changed the address) and the admin web app (`npm run dev`, at `http://localhost:3000`).
- The phone has the latest development build installed (rebuilt after the photo gallery was added). Open the app and connect it to Metro before the audience arrives.

**Accounts** (use the passwords you set; none are in the repository)

- **Landlord:** `kimlongly33@gmail.com`. Owns the 16 demo properties.
- **Admin:** `renttraceorg@gmail.com` (super admin), or `test.admin@renttrace.test`. The admin must be able to decide review cases.
- **Tenant:** none exists after the data reset. Create one before the demo with a plus address, for example `kimlongly57+tenant@gmail.com` (the verification email arrives in `kimlongly57@gmail.com`).

**Data to prepare** (about 10 minutes)

1. The landlord opens **Tenancies**, creates a tenancy on **Coogee Beachside Residence** (Whole house, any start date in the past), and invites the tenant's email.
2. The tenant accepts the invitation, and the landlord starts the tenancy. The tenancy must be **active** or the tenant cannot report anything.
3. Put two photos in the phone's gallery: a dripping tap and a damp wall.
4. In the app, choose **Select Photos** (not all photos) when asked, and allow those two. This shows the limited-access gallery in the demo.

**Backup plan.** Record the whole demo once as a screen recording on the phone and the laptop, and have it ready. If the Wi-Fi or the servers fail, say "Let me show you what that looks like" and play it. Also keep screenshots of each step.

**Rehearse the full run twice.** Several screens in this flow, such as reporting a condition and the admin's question and replies, have not been clicked through end to end yet. A rehearsal is the only way to know.

**Do not promise live push notifications.** Push needs the Apple and Google set-up that is not finished. Say "built, being finished" if asked.

---

## The script

### Slide 1. Title (Presenter 1, about 30 s)

> Hello everyone, and thank you for being here. We are [names], and this is **RentTrace**. In one sentence: RentTrace gives tenants, landlords and admins **one shared record** of a rental, so when there is a disagreement it can be settled with evidence instead of memory. We will take you through the problem, our solution, a live demo, and what is next.

### Slide 2. The problem (Presenter 1, about 1.5 min)

> Renting runs on records that nobody fully trusts. Think about four things everyone who has rented will recognise.
>
> First, **the condition of the place is argued from memory.** At move-out one side says the damage was already there, the other says it was not, and the only evidence is photos buried in phones, text messages and email threads.
>
> Second, **paperwork is scattered.** Agreements, notices and receipts sit in different inboxes, and nobody is sure which version is the current one.
>
> Third, **repairs leave no trail.** Who reported it, when, who was told, and whether it was really fixed: all hard to prove afterwards.
>
> And fourth, **there is no neutral referee.** When two people disagree, there is no agreed place to settle it, so it becomes a dispute.

### Slide 3. Everyone pays for the gap (Presenter 1, about 1.5 min)

> This is not one person's problem. **Tenants** end up arguing about bonds over damage they cannot disprove, with repairs ignored and no proof they ever asked. **Landlords** cannot prove the condition they handed over, lose paperwork, and spend hours chasing messages. And **both sides** get slow, stressful disputes and damaged relationships, with no shared history to point to.
>
> So the question we asked is simple: what if there was one record that both sides could see, add to, and agree on? I will hand over to [Presenter 2] to show you what we built.

### Slide 4. Our solution (Presenter 2, about 1 min)

> Thanks. Our answer is RentTrace: **one record that both sides can see, add to, and agree on.** It rests on three ideas. **Everything in one place**: listings, tenancies, repairs, condition reports and papers, with photos and history. **Both sides agree**: changes need the other party, and every question and answer stays attached. And **an admin settles disputes**: when two sides cannot agree, a neutral person reads both and decides. On the right you can see the three roles around the one shared record.

### Slide 5. The rule that keeps it fair (Presenter 2, about 1 min)

> This is the heart of the system, and we reuse it everywhere. Step one: someone proposes something, such as a tenant reporting a condition or a landlord publishing a paper. Step two: the other side answers: approve, reject, or ask for more information, and every question and answer stays on the record. Step three: if they still do not agree, either side can ask an admin to decide, with a reason. Step four: the admin reads both sides, can question both, then approves or rejects. Step five: it is recorded, with who, what, when and why, and the people involved are told straight away.
>
> The one sentence to remember: **nothing changes the shared record on one person's say-so.**

### Slide 6. From finding a place to a signed-off tenancy (Presenter 2, about 45 s)

> It starts before the tenancy. Anyone can browse listings with photos and no account. A tenant can request contact, and the landlord sees only their name; their email and phone are shared **only if the landlord accepts**. The landlord then invites the tenant by email, and the tenant joins through a link, on the web or in the app. Rent and term changes are proposed and approved by both sides.

### Slide 7. Repairs with a clear trail (Presenter 2, about 45 s)

> Repairs have a visible life. A tenant reports a problem with photos, for the right home. The landlord acknowledges it, and can assign a tradesperson linked to that property. Work starts and everyone sees the status. And closing it needs **the other side to agree it is fixed**, so nobody can quietly mark something done. Receipts attach to the repair, and both sides are told at every step.

### Slide 8. Condition reports (Presenter 2, about 1 min)

> Condition reports are the evidence that settles move-out arguments. The tenant reports with photos and notes. The landlord approves, rejects with a reason, or asks for more information. If a report is rejected, or nobody answers for 14 days, either side can ask an admin to decide. And we have just added a step: the admin can **ask both the tenant and the landlord a question** before deciding, either of them can reply, and the case goes back to the admin. Everything stays on the record: the photos, the reasons, every question and answer, and the admin's decision and why. You will see this live in a moment.

### Slide 9. Papers (Presenter 2, about 45 s)

> Papers work the same way. A landlord publishes a paper for a tenancy; the tenant confirms it or flags a problem. If nobody answers for 14 days it counts as expired. A flagged or expired version can go to an admin, who can again ask both sides a question first. Every version is kept, only one is current, and agreements need both sides' consent. Tenants can also add notices and receipts.

### Slide 10. The admin (Presenter 2, about 30 s, then hand over)

> The admin is the neutral referee. They work through queues of cases, manage people and roles, block abuse, and see a live overview of the platform. That is the theory. [Presenter 3] will now show it working.

### Slide 11. Live demo (Presenter 3 introduces, about 30 s)

> Thanks. We are going to follow one tenancy through a repair and then a dispute. I will be the **tenant on the phone**, and [Presenter 4] will be the **landlord and the admin on the web**. Five steps, about eight minutes. Please watch the phone on the screen first.

Now run the demo (below). When it ends, put slide 12 up.

### Slide 12. Trust and security (Presenter 4, about 1 min)

> You have seen the process; now why you can trust it. **Sign-in** is Google or email and password, and admins also need an authenticator code. **Roles and permissions** are custom for admins, and nobody can hand out a permission they do not hold. There is a **complete history**: every change records who, when, why, and on whose behalf, and that history is what makes the dispute process credible. And **data is protected**: passwords and tokens are stored hashed, files are private, and sign-in attempts are rate limited.

### Slide 13. One system, three parts (Presenter 4, about 1 min, then hand over)

> Under the hood there are two clients and one API. The **mobile app** is for tenants and landlords on iOS and Android. The **web and admin app** is where people manage things and where admins decide. Both talk to one **REST API** with more than 250 endpoints, OpenAPI documentation and over a thousand automated tests. PostgreSQL is the single source of truth, and Redis handles rate limits. Emails go out in the background so they never slow a request down. Everything goes through the same rules, so the web, the phone and the tests all agree. Over to [Presenter 3].

### Slide 14. Built for the phone (Presenter 3, about 1 min)

> The app is a first-class client, not a shrunken website. Tapping a **push notification** opens the right screen; push is built and we are finishing the Apple and Google set-up. **Photos your way**: take a photo, choose from your photos, or add a file, and the gallery you saw only shows the photos you allow. **Email links** for verification, reset and invitations open the right screen in the app. And **records are per tenancy**, so repairs, papers and conditions for the home you choose, with replies in one thread.

### Slide 15. Where we are today (Presenter 3, about 45 s)

> To be honest about status: the back end has more than 250 endpoints and over a thousand automated tests, there are two apps, three roles, and real email and Google sign-in. We have demo data ready, with 16 properties, 34 units and 18 tradespeople. Some screens have not had a full walkthrough yet, which is why we rehearse before demoing.

### Slide 16. What comes next (Presenter 3, about 45 s)

> Three things. First, **finish the conversation**: correction and removal requests do not yet have the same ask-and-reply step. Second, **get it hosted**, with a real domain so email links open the app directly. Third, **ship the apps** on iOS and Android with push, then polish and test with real users. Thank you. I will pass back to [Presenter 1] to close.

### Slide 17. Close (Presenter 1, about 30 s)

> Our promise is on the screen: **one record, both sides, a fair outcome.** Thank you for listening. We would be happy to take your questions, and all four of us will answer.

---

## Demo run-sheet (about 8 minutes)

**P3** drives the phone as the tenant. **P4** drives the laptop (landlord, then admin). Narrate what you do in one short sentence. If a step fails, skip to the next and use the backup recording.

| #      | Who       | Do this                                                                                                                                                                                                                                                                                                     | Say                                                                                                   | You should see                                        |
| ------ | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| **1**  | P3, phone | Open the app, tab **Explore**, scroll the listings, open **Coogee Beachside Residence**. Point at the photos and the **Request contact** button.                                                                                                                                                            | "A visitor can browse with no account. Contact details stay private until the landlord accepts."      | Listing with photos, units and rent.                  |
| **2**  | P3, phone | Tab **Records**. Show the bar at the top ("Records for Coogee Beachside Residence"). Tap **Maintenance**, then **Report an issue**. Type a title such as "Kitchen tap is leaking" and a description. Tap **Add photos**, choose **Choose from your photos**, pick the tap photo, then **Add 1 of 5**. Send. | "The report names the home. The gallery shows only the photos I allowed."                             | A popup: "Repair reported".                           |
| **3**  | P4, web   | Sign in at `http://localhost:3000` as the landlord. Open **Maintenance** and the new repair. Click **Acknowledge**, then **Book a tradesperson** and choose **Harbour City Plumbing**, then **Start work**.                                                                                                 | "The landlord sees it at once and books a tradesperson linked to this property."                      | Repair status moves to In progress with the provider. |
| **4**  | P4, web   | Click **Propose closing this issue** (fixed).                                                                                                                                                                                                                                                               | "Closing needs the other side to agree."                                                              | A closure proposal waiting for the tenant.            |
| **5**  | P3, phone | Open the repair in **Records**, confirm the closure.                                                                                                                                                                                                                                                        | "I agree, so it is closed. Nobody could close it alone."                                              | Repair shows Closed.                                  |
| **6**  | P3, phone | **Records**, then **Condition**, then **Report a condition**. Title "Damp patch in the bedroom", a short description, choose the date from the calendar, add the damp photo. Send.                                                                                                                          | "Now a disagreement. I report damp, with a photo and a date."                                         | A popup: "Condition reported".                        |
| **7**  | P4, web   | As the landlord, open the **tenancy**, find **Conditions reported by tenants**, click **Reject** and give a reason such as "No damp at the inspection".                                                                                                                                                     | "The landlord rejects it, with a reason. Without a referee this is where it would stay stuck."        | The report shows as rejected.                         |
| **8**  | P3, phone | Open the report, tap **Ask an admin to decide**, write why, send.                                                                                                                                                                                                                                           | "I can ask an admin to decide. I have to give a reason."                                              | Status becomes **With an admin**.                     |
| **9**  | P4, web   | Sign in as the admin. **Review cases**. Open the case and click **Ask for more information**. Write: "Was the damp there when you moved in?" Send.                                                                                                                                                          | "The admin does not have to guess. They can ask both sides."                                          | The case moves to **Waiting for a reply**.            |
| **10** | P3, phone | The report now reads **An admin asked for more**. Open it, tap **Reply to the admin**, answer "No, it started in June", send.                                                                                                                                                                               | "I reply on my phone. The landlord can reply too."                                                    | The reply appears in the thread.                      |
| **11** | P4, web   | (Optional, if time) as the landlord, **Reply to the admin** on the same report.                                                                                                                                                                                                                             | "Either side can reply."                                                                              | Thread shows both replies.                            |
| **12** | P4, web   | Back as the admin, **Review cases**, **Waiting for you**: the case is back with the whole conversation. Click **Approve** and write a reason.                                                                                                                                                               | "The admin now has the full conversation, and decides. Both sides are told, and it is on the record." | Report is approved, with the admin's reason.          |

**Shorter version (4 minutes):** do steps 2, 3, 6, 7, 8, 9, 10 and 12. Skip 1, 4, 5 and 11.

### If something goes wrong

| Problem                           | What to do                                                                             |
| --------------------------------- | -------------------------------------------------------------------------------------- |
| The phone cannot connect          | Check the Wi-Fi and the Mac's address (see the checklist). Fall back to the recording. |
| A button has a different name     | Say what it does; the labels above come from the apps but may have changed.            |
| The photo gallery is empty        | Tap **Manage** and allow the two photos, or use the camera instead.                    |
| A reply or status does not update | Pull down to refresh on the phone, reload the page on the web.                         |
| Anything else                     | "Let me show you the recording of this step," then carry on.                           |

---

## Questions you may be asked

- **"What stops someone uploading a fake photo?"** The system does not claim a photo is genuine. It makes sure both sides see it and can dispute it, and an admin decides. Everything, including the date, the reasons and the questions, is recorded.
- **"What stops a landlord rejecting everything?"** The tenant can escalate a rejection to an admin. Unanswered reports can be escalated after 14 days.
- **"Who sees my contact details?"** At first the landlord sees only your name and your message. Your email and phone are shared only if they accept your contact request.
- **"Is it live?"** Not yet. It runs locally with demo data. Hosting is one of the next steps.
- **"Does it take payments?"** No. It is a record and communication system, not a payment system.
- **"What about the mobile push notifications?"** Built; the Apple and Google set-up is still to finish, so we have not shown it live.
- **"How do you stop admins abusing their power?"** Admin actions are recorded with who, when and why, and nobody can grant a permission they do not hold.
