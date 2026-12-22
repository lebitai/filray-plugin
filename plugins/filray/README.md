# Filray

Ask Claude to review your synced Filray meetings. You can open a cited transcript segment to check the speaker, original wording and translation.

## Connect your account

You need a Filray account with meetings synced to the cloud. Open the plugin's Connectors tab, connect Filray and sign in. In Claude Code, open `/mcp` to authenticate the Filray server. Approve meeting reading and transcript search only. Choose the past 7 days, the past 30 days or all eligible meetings. See the [setup guide](https://app.filray.com/integrations/help) for help connecting.

## Try a question

- “Brief me on the Q4 product launch meeting. Which milestone still needs confirmation?”
- “Who will verify the directory assets, by when, and where did they say so?”
- “Compare the English and Chinese wording of the acronym requirements in the APAC onboarding review.”

If there is no saved summary, Claude can work from the transcript. Trial access covers up to five recent meetings. Personal Privacy Vault meetings are unavailable through the cloud connector.

## Data and controls

Claude sends your search terms, meeting identifiers and pagination parameters to Filray. Claude receives the requested meeting details, transcript passages, speaker labels, translations, saved summaries and citations. Connect only if you can share this material with Claude. These skills read data and draft results in the conversation. They do not send messages or edit your meetings.

The plugin has no separate database. Filray records connection activity and may use OpenAI to process search terms for semantic matching. [Disconnect Filray](https://app.filray.com/settings/integrations) to stop new requests. Existing conversations may retain prior results. See the [privacy policy](https://app.filray.com/privacy) or [contact support](https://app.filray.com/support).
