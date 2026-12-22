package com.noorai.app

import com.noorai.app.core.data.FoundationOfflineAiClient
import com.noorai.app.core.data.OfflineContentRepository
import com.noorai.app.core.model.ContentSourceType
import com.noorai.app.core.model.ModuleAvailability
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class DomainSourceAttributionTest {

    @Test
    fun surahAlFatihahHasSevenVerifiedVersesMarkedQuranPrimary() {
        val verses = OfflineContentRepository.surahAlFatihah
        assertEquals(7, verses.size)
        assertTrue(verses.all { it.sourceType == ContentSourceType.QURAN_PRIMARY })
        assertTrue(verses.all { it.translationUr.isNotBlank() && it.translationEn.isNotBlank() })
    }

    @Test
    fun unconfiguredAiClientNeverFabricatesResponses() = runBlocking {
        val client = FoundationOfflineAiClient()
        val result = client.queryEducationalGuidance("What is the ruling on Wudu?", "en")
        assertTrue("Unconfigured AI client must fail honestly rather than return fake data", result.isFailure)
    }

    @Test
    fun foundationAndQuranModulesReportReady() {
        val readyModules = OfflineContentRepository.moduleRoadmap.filter {
            it.availability == ModuleAvailability.FOUNDATION_READY
        }.map { it.id }.toSet()
        assertEquals(setOf("foundation_dashboard", "quran_reader"), readyModules)
    }
}
