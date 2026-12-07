# Customer Management — product owner catch-up

**Date:** Tuesday 14 April, 10:00–10:30
**Called by:** Priya Raghavan (Product Owner, Customer Operations)

**Attendees**

- Priya Raghavan — Product Owner
- Tom Wheeler — Engineering Lead
- Marta Nowak — Developer
- Dee Osei — Team Leader, Customer Support (joined ~10:06)

---

**Tom:** Morning. I think we're waiting on one more.

**Priya:** Dee said she'd try to make it, she's got something running over. Let's start, she can catch up.

**Marta:** Can everyone hear me? My headset's been dropping all week.

**Priya:** You're fine, you're clear.

**Marta:** Great. Ignore the noise in the background, they're drilling something on the floor below.

**Priya:** Lovely. Okay — so, quick recap of where we are and then the thing I actually want to talk about. The list is live, people are using it, adding customers works. That's all been fine, no complaints, which is a first.

**Tom:** No bugs raised at all, actually. I checked yesterday.

**Priya:** Right. So the ask this time comes out of a session I had with Dee's team last Thursday. I sat with them for about two hours just watching them work.

**Marta:** How was that?

**Priya:** Genuinely useful. Painful, but useful. So — the way it works at the moment, they've got the list up, they've got the names, they've got the email addresses, and that's it. That's everything the tool gives them.

**Tom:** Which is everything we store, to be fair.

**Priya:** Sure, I'm not blaming the tool. But what happens in practice is, someone calls in, or an email comes through, and the first thing they do is find that person in the list. Fine. Then they need to know more about that person than what's on the list, and at that point they're off into three other systems.

**Marta:** Which systems?

**Priya:** The old account tool mostly. Sometimes a spreadsheet that I'd rather not talk about.

**Tom:** [laughs] There's always a spreadsheet.

**Priya:** There's always a spreadsheet. And the spreadsheet is somebody's personal copy, obviously.

---

_[Dee joins]_

**Dee:** Sorry, sorry. Previous one ran long.

**Priya:** No problem, we've only just started. I was describing the thing from Thursday.

**Dee:** The looking-things-up problem?

**Priya:** That one, yes.

**Dee:** Right. Yeah. So — can I just say what it looks like from our side? Because I think it sounds smaller than it is.

**Priya:** Please.

**Dee:** So we've got the list, that's great, we can find who we're after really quickly now, that bit's much better than it was. But the list is the end of the road. There's nowhere to go from it. You've found your person and then you're stuck looking at a name and an email address and you still don't know anything about them.

**Tom:** So you want to be able to get from a name in that list to that customer specifically.

**Dee:** Yes. Click on them, get to them. At the minute you can click on a row and nothing happens, and people do try, by the way. I've watched new starters click a name three or four times before they ask.

**Marta:** That's fair, that's a reasonable thing to expect.

**Dee:** It's the first thing anyone tries.

**Priya:** And that's really the ask. The list gets you to the right person, and then you need to be able to go into that person and see what we hold about them.

---

**Tom:** Okay. Let me ask the awkward question, then. What do you actually want to see when you get there? Because right now the database has a first name, a last name and an email address. That's the lot. If you go into a customer we haven't got anything else to show you.

**Priya:** Yeah, I knew that was coming.

**Dee:** That's still better than nothing, honestly.

**Tom:** Is it though?

**Dee:** It is, because half the time on a call I'm confirming I've got the right person before I do anything else. There are two Clarkes and I think three people at the same email domain.

**Marta:** There are, I've seen the data.

**Dee:** So even just having somewhere that's unmistakably that one customer — where I'm confident I'm looking at the right person and not the one immediately above them — is worth something on its own.

**Priya:** And the other reason I don't want to wait for every possible field is that the moment there's somewhere for a customer's information to live, we've got somewhere for the rest of it to go. At the moment there's nowhere. Every conversation about "should we be holding X about a customer" dies right there, because there's nowhere for X to surface.

**Tom:** That's a reasonable argument.

**Priya:** So my instinct is to start with what we already hold and grow it later. I do want to check whether there's anything obvious we should include now, though, rather than deciding that in this meeting.

---

**Marta:** What's the usage likely to look like? Is this a handful of people or something that could go much wider?

**Dee:** The support team would use it constantly. It's the main thing we do: find the customer, work out who they are, deal with whatever they've come to us about.

**Marta:** How many users should we expect at the upper end?

**Dee:** I couldn't give you a reliable number. It's the support team now, but I don't know how far it might spread later.

**Priya:** Let me put a sensible upper limit on that before the follow-up. I don't want us designing for an imaginary enterprise rollout, but I don't want the number left vague either.

**Tom:** Noted.

---

**Priya:** Sorry — Dee, before you drop off, did the thing with the reporting deadline get sorted?

**Dee:** Thursday now, apparently. Not my problem this month, thankfully.

**Priya:** Good. Okay, ignore me, back to it.

---

**Tom:** So how would we know this has actually worked? What changes for Dee's team?

**Dee:** For me it's simple. Someone picks a customer out of the list and they can see that customer's details, instead of digging through three other systems or asking a colleague. That's it. If they can do that, it's worked.

**Priya:** And I'd add — nobody should have to remember a customer's ID number, or type anything, or know a trick. They found them in the list, they should be able to go into them from there.

**Marta:** That's clear enough.

**Tom:** It's not a huge amount of work, on the face of it. The data's there, we'd need a way to fetch one customer rather than all of them, which is small.

**Marta:** That's about an afternoon.

**Tom:** The front end is where the actual thinking is. We need to decide whether this is its own page or something like a panel or pop-up over the list.

**Priya:** Bring me the options and a recommendation. I can make the product call once I understand the difference.

**Tom:** That's one question, then. The other is whether the first version shows only the fields we already hold, or whether we wait and add more data before we ship it.

**Priya:** Good. Let's settle that, the page-versus-panel question, and the user limit next time. Those are the decisions I need to make.

---

**Priya:** Right, I've got another one at half past. Where does that leave us?

**Tom:** Leaves us with: from the customer list, you can select a customer and get to that customer's details. We'll come back with the three points we've just agreed: page or panel, what data goes into the first version, and the maximum number of users we should design for.

**Priya:** That's it. That's the ask.

**Dee:** And if it lands, I'll stop getting asked why clicking a name doesn't do anything.

**Priya:** [laughs] That's the real success measure.

**Marta:** I'll have a look at the backend side this afternoon, it's the straightforward bit.

**Tom:** I'll put the follow-up in for next week so we can close those three decisions.

**Priya:** Whenever suits. I'm around most of this week, Thursday's a write-off.

**Tom:** Understood.

**Priya:** Thanks all.

**Dee:** Thanks. Bye.

**Marta:** Bye.

_[Meeting ended 10:31]_
