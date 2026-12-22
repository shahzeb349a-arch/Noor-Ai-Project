package com.noorai.app.core.data

import com.noorai.app.core.model.ContentSourceType

/**
 * Contract for future secure backend AI Islamic assistant communication.
 * IMPORTANT SECURITY RULE:
 * - Zero API keys or model secrets may ever be embedded in the Android APK.
 * - All AI requests must route through our authenticated backend proxy (`/api/assistant/ask`).
 * - Responses must return structured source citations and clearly label AI-generated guidance.
 */
interface SecureAiBackendClient {
    suspend fun queryEducationalGuidance(
        question: String,
        languageCode: String
    ): Result<AiGuidanceResponse>
}

data class AiGuidanceResponse(
    val guidanceSummary: String,
    val sourceType: ContentSourceType = ContentSourceType.AI_EDUCATIONAL_GUIDANCE,
    val verifiedCitations: List<String>,
    val disclaimer: String
)

/**
 * Honest unconfigured client used during Phase 1 (Foundation).
 * Never fabricates responses or simulates AI answers.
 */
class FoundationOfflineAiClient : SecureAiBackendClient {
    override suspend fun queryEducationalGuidance(
        question: String,
        languageCode: String
    ): Result<AiGuidanceResponse> {
        return Result.failure(
            IllegalStateException(
                "AI Islamic Assistant module is scheduled for a future phase and requires a configured secure backend."
            )
        )
    }
}
