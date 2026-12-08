
# Educational sources

The source registry is maintained in `frontend/src/features/learning/content/references.ts`. It records the publisher, topic, jurisdiction, URL, available publication date and date the referenced source was accessed for this milestone. Lesson records link to relevant source IDs. A checked source indicates the referenced official material was available for review. It does not certify every lesson or validate the applicability of an external rule.

Philippine references include [BSP Financial Education](https://www.bsp.gov.ph/Pages/InclusiveFinance/FinancialEducation.aspx), [BSP fraud guidance](https://www.bsp.gov.ph/Media_and_Research/Primers%20Faqs/Protect_yourself_from_Fraud_and_Scam.pdf), [BSP consumer assistance](https://www.bsp.gov.ph/Pages/InclusiveFinance/ConsumerAssistanceChannelsChatbot.aspx), [PSE investing guidance](https://www.pse.com.ph/investing-at-pse/), [PSE EDGE](https://edge.pse.com.ph/), and the [PSE trading participant directory](https://www.pse.com.ph/directory/). The Philippine SEC advisory links to iMessage. Direct access to the eRAMP registry and iMessage could not be confirmed using the review tooling. The app identifies the registry as requiring review.

Investor.gov sources cover general concepts such as budgeting, diversification, financial statements and order types. Their US filing procedures and order rules do not establish Philippine requirements. The curriculum uses worked hypothetical examples and educational accounting conventions. Independent editorial review of each activity remains pending.

Review source links and dates when revising the curriculum. Recheck market-specific figures against a primary document with an effective date. Keep changing information unavailable when the relevant policy, applicability or date cannot be confirmed. Run `npm run test:content` from `frontend/` after updating the registry.
