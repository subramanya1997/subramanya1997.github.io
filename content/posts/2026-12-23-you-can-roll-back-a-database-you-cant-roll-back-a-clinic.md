---
layout: post
title: "You Can Roll Back a Database. You Can’t Roll Back a Clinic."
description: "What the AdvancedMD shutdown exposed about legacy EHRs, missing lab reports and the work a clinic has to reconstruct after a security incident."
excerpt: "AdvancedMD asked clinics to have labs fax over any results they were expecting. I got stuck on the word “expecting.” If the EHR keeps track of which patients are waiting on results, where do you get that list when it goes offline?"
author: Subramanya N
date: 2026-12-23
last_modified_at: 2026-12-23
image: /assets/images/ehr-downtime-card.png
tags: [Healthcare, Cybersecurity, EHR, Security, Health IT]
mermaid: false
ready: true
schema_type: TechArticle
---

On December 22, at 4:37 p.m. Mountain time, AdvancedMD suggested a workaround for clinics waiting on lab reports. Have the lab fax over “any results you are expecting.”[1]

I got stuck on the word **expecting**.

If I run a clinic and I use my electronic health record (EHR) to keep track of which results I am expecting, where do I get that list when you turn off my EHR?

I went down this rabbit hole after reading [Dr. Suren’s piece](https://x.com/DrSurenMD/status/2135750814979231947) on the AdvancedMD outage. I work in AI security, so my first instinct was to look at what got disconnected, in what order, and what it took to turn it back on. Halfway through reading the incident updates I realized I was looking at the wrong end of the problem.

## What came back on Tuesday

AdvancedMD paused sign-ins on December 17 to investigate a security concern. Five days later, at 2:55 p.m. on December 22, it announced that it had started bringing the EHR and practice management software back online. An hour and 42 minutes later came the update about the fax.[1]

By Wednesday afternoon a physician could open a patient’s chart, pull up an old lab result and write a new order. The software still couldn’t send that order electronically. In the other direction, some results were coming through from outside labs and some could still be delayed or missing. The Report Center was unavailable. All of this was true at the same time, on the same product, according to the company’s December 23 feature update.[2]

A practice could look up an existing order. I don’t know what other ways a particular practice had of pulling together its outstanding orders. What I do know is that looking up an order for a patient whose name you already have and figuring out which patients’ names you should be looking up are two very different queries.

The second one is a good part of what you bought the software for.

## Why a second copy doesn’t solve this

If a database server dies, I can promote a replica. If I’ve just discovered that somebody may have access to my production environment, I have a slightly different problem. How much of the infrastructure I use to authenticate people, administer that replica and connect it to other companies am I still willing to trust?

And I only get to make that decision for my half of the connection. Redox, which moves data between healthcare systems, told TechCrunch it had disabled its connections to AdvancedMD as a precaution.[3] AdvancedMD could bring its end up and still have to wait for the other end to be comfortable talking to it again.

I have no visibility into AdvancedMD’s internal architecture. The company said its investigation was ongoing and that it didn’t currently believe protected health information or personally identifiable information was involved.[2] What interests me is how much work a reasonable security decision can push onto the people running a clinic.

Give the clinic a perfect, read-only copy of every chart as of Thursday morning. Give it every open order too. Now let the clinic see patients for five days.

By Tuesday the lab knows about specimens it received on Friday. Somebody at the practice has taken a phone call about a result. A covering physician has acted on it. The copy you gave the clinic on Thursday is still a perfectly accurate description of Thursday.

I can roll a database back to Thursday morning. What do I do with all the patients the practice has seen since Thursday morning?

## The 62% number

I went looking for a paper that measured how much longer it takes to get a lab result during a cyberattack. I found one that did a very good job of explaining why that number is so hard to come by.

In 2019, Ethan Larsen and his coauthors published a study of a 2016 ransomware incident. The hospitals spent roughly 48 hours completely offline and another 48 hours bringing systems back in stages. The researchers pulled the paper records for 15 types of lab tests ordered by the emergency department and compared them with electronic records from the same period a year earlier.[4]

Eleven of the 15 took longer. The authors reported an average increase of 20 minutes, or 62%. Then I got to Figure 2.

<figure style="margin: 2rem 0;"><picture><source media="(max-width: 550px)" srcset="/assets/images/ehr-lab-reporting-mobile.svg" width="680" height="906"><img src="/assets/images/ehr-lab-reporting-time.png" width="1540" height="720" style="display: block; width: 100%; height: auto;" loading="lazy" alt="The lab normally measured time through reporting. During downtime, the records stopped at printing, leaving the reporting interval unknown."></picture><figcaption style="font-size: 0.92em; line-height: 1.5; margin: 0.8rem 0 0;">Where the clock stopped in Larsen et al. [4]. During the outage, reporting times were rarely documented. The lines show the order of events. Their lengths carry no time scale.</figcaption></figure>

Under normal operations the researchers could follow a specimen from the time the lab accepted it to the time the result was reported to the clinician. During the outage they could follow it up to the point where the analyzer finished and the result printed. After that somebody had to go through the printouts, identify critical results, report those directly to physicians, and batch the remaining reports for fax or hand delivery. The paper forms were supposed to capture the reporting time. They rarely did.[4]

The 62% figure stops at the printer on the downtime side of the comparison. The very work that had just become manual disappeared from the measurement. We don’t know how much longer it took to actually get the result to a clinician. At one of the two hospitals the researchers couldn’t use any of the paper records for a meaningful analysis.

There’s a second paper, by Andrew Goodwin and his colleagues, that I think is worth reading alongside this one. A cyberattack took their institution’s EHR down for 25 days. The clinical pathology lab brought in additional people to report results. During that period it couldn’t accurately say how many specimens it had processed, how many it had diverted to other labs or how many results it had reported.[5]

These are hospital labs. I wouldn’t take the 62% and apply it to an outpatient practice. What I would take from both papers is how easy it is to keep doing the work and lose the ability to account for it.

## What I missed about the two clocks

In January I wrote about [Animesh Koratana’s two clocks problem](/2026/01/01/what-are-context-graphs-really/). One clock tells you what’s true now. The other tells you how you got there. I used the example of a CRM that knows you lost a deal and has very little idea why.

Reading the lab paper, I realized I’d taken something for granted. I’d assumed the software was at least in the room when the interesting thing happened.

A lab can send a report electronically on Tuesday that a physician already acted on by phone on Friday. The timestamp on Tuesday’s message can be accurate down to the millisecond. You still can’t tell whether anyone picked up the phone on Friday. And if the lab amended the report on Monday, the fact that the physician saw Friday’s version is suddenly a very different piece of information.

This is where I think legacy EHR design gets expensive for a small practice. By legacy I mean the assumption that because the chart is where the work eventually gets documented, it’s also the only place we need to keep track of work in progress. You can build a brand new cloud product with that assumption.

Scan Friday’s piece of paper into the chart and a human opening the chart can read it. Run a query for all the orders placed on Friday that are still waiting for a result and that piece of paper is of very little use unless somebody also entered the order in a form the software can query. The federal SAFER guide actually calls out this distinction between scanning a document and entering an order as coded data.[6]

Somebody at the practice gets to do that translation on Tuesday, while Tuesday’s patients are walking in.

## Where I land

If I were building an EHR today, I’d spend as much time on what the clinic can write while I’m offline as I would on what it can read.

I’d want the practice to have a small, independently accessible record of work in progress. An order would show up there as soon as the clinician signed it, with the patient, the person responsible for follow-up and the last thing the lab had actually confirmed. If the lab hadn’t confirmed receipt, I’d leave that field blank. That blank is useful information. The practice could keep adding to it while disconnected. When the systems came back, I’d want to see Friday’s phone call next to Tuesday’s electronic report, including which version the physician reviewed. The SAFER guide on test results recommends tracking the process from the lab receiving the order through the clinician acknowledging the result. It separately calls for notifying clinicians when a result changes.[7]

There’s a real security cost to doing this. I’ve just created another place with sensitive patient data and another way to get to it. Give it the same administrator credentials as production and I may have to shut both down together. Copy the entire chart into it and I’ve made the consequences of getting that decision wrong considerably worse. That’s why I’d start with the outstanding work and keep the history of who did what, when and on whose behalf.

The more I think about it, the more I like the word AdvancedMD used.

A result is something the lab sends you. **An expectation is something the clinic creates the day it orders the test.** It can exist for days before the lab has anything to send back. And if the order never made it to the lab, you can ask the lab to resend everything it has. That patient will still be missing from the list.

## References

[1] [AdvancedMD incident timeline, December 17–23](https://status.advancedmd.com/incidents/nssrqblm2jqv)

[2] [AdvancedMD feature availability, December 23 at 4:22 p.m. MST](https://info.advancedmd.com/security-incident-response-resource-center.html)

[3] [TechCrunch on the shutdown and Redox’s response](https://techcrunch.com/2026/12/18/advancedmd-takes-healthcare-software-used-by-65000-providers-offline-over-a-security-concern/)

[4] [Larsen et al., Continuing Patient Care during Electronic Health Record Downtime, Figure 2 and Table 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC6620179/)

[5] [Goodwin et al., Anatomy of a Cyberattack, Part 2, Managing a Clinical Pathology Laboratory During 25 Days of Downtime](https://doi.org/10.1093/ajcp/aqab213)

[6] [SAFER Guide on Contingency Planning, practices 1.3 and 1.4](https://healthit.gov/wp-content/uploads/2025/06/SAFER-Guide-2.-Contingency-Planning-Final.pdf)

[7] [SAFER Guide on Test Results Reporting and Follow-Up, practices 2.1, 2.3 and 2.4](https://healthit.gov/wp-content/uploads/2025/06/SAFER-Guide-8.-Test-Results-Reporting-Final.pdf)
