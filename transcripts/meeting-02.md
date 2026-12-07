# Customer Management — customer detail follow-up

**Date:** Thursday 23 April, 10:00–10:20
**Called by:** Priya Raghavan (Product Owner, Customer Operations)

**Attendees**

- Priya Raghavan — Product Owner
- Tom Wheeler — Engineering Lead
- Marta Nowak — Developer
- Dee Osei — Team Leader, Customer Support

---

**Priya:** Thanks for finding time. We left the last meeting with three things to settle: whether customer details should open on a page or in a panel, whether the first version needs any more data, and the maximum number of users we should design for.

**Tom:** That's right. Marta's looked at the backend as well. Fetching one customer is as small as we thought, but we haven't built it yet.

**Marta:** It should be straightforward once we start. It does need to come first, though — there's nothing for the page to show until that call exists, so I'd want it built and working before I put the page on top of it.

**Priya:** That's your side of it. Does it change any of today's decisions?

**Marta:** No. The decisions today are all on the shape and scope of the feature.

**Priya:** Good. Let's take them in order.

---

**Tom:** When someone clicks a customer in the list, we could open a separate page, show a pop-up, or use a slide-out panel. I recommend a separate page. It's simpler to build properly, it gives each customer a shareable link, and the browser's back button behaves as people expect.

**Dee:** A separate page makes sense to me. Once I've found the customer, I want to concentrate on that person rather than keep the list open behind them.

**Priya:** Agreed. We'll use a separate page, reached by clicking the customer's name in the list.

**Marta:** I'll make the name a normal link, with the usual hover treatment. The customer ID can sit in the URL, but nobody has to type or remember it.

**Dee:** Can I add one thing to that? If it's a page rather than a panel, we need a visible way back to the list. My team live in the browser, but plenty of them don't use the back button — they look for something on the screen to click.

**Tom:** Fair point. The browser's back button will still work, but we shouldn't leave it as the only way back.

**Priya:** No, that's right. We'll put a button on the customer detail page that takes you back to the customer list.

**Dee:** Top left, please. That's where people look for it, and it keeps it clear of the customer's details.

**Priya:** Top left, then. And what does it say?

**Dee:** "Back to customers". Say what it does, so nobody has to guess.

**Priya:** Agreed. A button labelled "Back to customers" in the top left of the customer detail page, which returns the user to the customer list.

**Marta:** I'll point it straight at the list rather than at your history, so it does the same thing whether you came from the list or from a link someone sent you.

**Tom:** That's what I'd want. No surprises.

**Marta:** And there's nothing to put back when you get there — the list has no search or filters — so it's just the list as you normally see it.

**Priya:** Good, nothing to preserve. Page view settled, with the back button on it.

---

**Tom:** Next, the data. We currently hold first name, last name and email address. Do we ship the page with those fields, or wait until we have more?

**Priya:** Ship what we already hold. Additional customer data is deferred. We can extend the page when there is an agreed requirement for another field.

**Dee:** That's enough for the first version. It still lets us confirm that we're looking at the right person. As long as it's the real record — I'll be reading it back to someone on a call, so it can't be a copy of what was on the list or a stand-in while we wait for something.

**Marta:** It'll fetch that customer's record when you open the page — nothing carried over from the list, nothing hard-coded. So the page shows first name, last name and email address, and no extra fields in this feature.

**Priya:** Correct.

---

**Tom:** Last one: scale. What maximum number of users should this version support?

**Priya:** Design it for no more than 100 users. That covers the expected use without making us build for a much larger rollout that isn't planned.

**Marta:** That's comfortably within what the current application and database can support. It doesn't require any special architecture for this feature.

**Tom:** Maximum 100 users, then.

---

**Priya:** Let's read it back once so we're clear.

**Tom:** A user selects a customer's name from the list and opens a separate page for that customer. The page shows that customer's own record, first name, last name and email address, retrieved when the page opens, with a button labelled "Back to customers" in the top left that returns the user to the customer list, however they arrived at the page. Additional customer data is deferred. The feature is designed for a maximum of 100 users.

**Priya:** Confirmed.

**Dee:** That covers what the support team needs.

**Marta:** I've got everything I need to build it.

**Tom:** Nothing outstanding from our side.

**Priya:** Good. Thanks, everyone.

**Dee:** Thanks.

**Marta:** Bye.

_[Meeting ended 10:18]_
