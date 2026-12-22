export interface AndroidSourceFile {
  path: string;
  layer: string;
  purpose: string;
  snippet: string;
}

export const ANDROID_SCAFFOLD_FILES: AndroidSourceFile[] = [
  {
    path: 'android/app/src/main/java/com/noorai/app/MainActivity.kt',
    layer: 'App Entry & WindowSizeClass',
    purpose: 'Configures edge-to-edge display, computes WindowWidthSizeClass for phones vs tablets, and applies NoorTheme.',
    snippet: `class MainActivity : ComponentActivity() {
    @OptIn(ExperimentalMaterial3WindowSizeClassApi::class)
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val widthSizeClass = calculateWindowSizeClass(this).widthSizeClass
            val dashboardViewModel: DashboardViewModel = viewModel()
            val uiState by dashboardViewModel.uiState.collectAsState()
            var currentDestination by rememberSaveable {
                mutableStateOf(NoorTopLevelDestination.DASHBOARD)
            }
            NoorTheme(
                darkTheme = uiState.darkTheme,
                language = uiState.language,
                textScale = uiState.textScale
            ) {
                NoorAdaptiveScaffold(
                    widthSizeClass = widthSizeClass,
                    currentDestination = currentDestination,
                    onDestinationSelected = { currentDestination = it }
                ) {
                    DashboardScreen(...)
                }
            }
        }
    }
}`
  },
  {
    path: 'android/app/src/main/java/com/noorai/app/core/designsystem/Theme.kt',
    layer: 'Core Design System',
    purpose: 'Emerald Green, Dark Navy, and Satin Gold Material 3 theme with RTL LayoutDirection and text-scale accessibility.',
    snippet: `@Composable
fun NoorTheme(
    darkTheme: Boolean,
    language: SupportedLanguage,
    textScale: TextScalePreference,
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColors else LightColors
    val layoutDirection = if (language.isRtl) LayoutDirection.Rtl else LayoutDirection.Ltr

    CompositionLocalProvider(
        LocalNoorColors provides extendedColors,
        LocalLayoutDirection provides layoutDirection
    ) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = createNoorTypography(textScale.multiplier),
            content = content
        )
    }
}`
  },
  {
    path: 'android/app/src/main/java/com/noorai/app/core/navigation/NoorAdaptiveScaffold.kt',
    layer: 'Core Navigation',
    purpose: 'Switches automatically between Bottom NavigationBar on compact phones and NavigationRail on tablets.',
    snippet: `@Composable
fun NoorAdaptiveScaffold(
    widthSizeClass: WindowWidthSizeClass,
    currentDestination: NoorTopLevelDestination,
    onDestinationSelected: (NoorTopLevelDestination) -> Unit,
    content: @Composable () -> Unit
) {
    val useNavigationRail = widthSizeClass != WindowWidthSizeClass.Compact
    Scaffold(
        bottomBar = { if (!useNavigationRail) { /* NavigationBar */ } }
    ) { innerPadding ->
        Row(Modifier.fillMaxSize().padding(innerPadding)) {
            if (useNavigationRail) { /* NavigationRail */ }
            Box(Modifier.weight(1f)) { content() }
        }
    }
}`
  },
  {
    path: 'android/app/src/main/java/com/noorai/app/core/model/DomainModels.kt',
    layer: 'Core Domain Model',
    purpose: 'Enforces explicit source typing between Quran, Hadith, Scholarly explanations, and AI educational guidance.',
    snippet: `enum class ContentSourceType {
    QURAN_PRIMARY,
    HADITH_VERIFIED,
    SCHOLARLY_NOTE,
    AI_EDUCATIONAL_GUIDANCE
}

enum class ModuleAvailability {
    FOUNDATION_READY,
    SCHEDULED_NEXT
}`
  },
  {
    path: 'android/app/src/main/java/com/noorai/app/core/data/SecureAiBackendClient.kt',
    layer: 'Core Security Boundary',
    purpose: 'Ensures zero AI keys exist inside the Android APK and never fabricates AI responses in offline Phase 1.',
    snippet: `interface SecureAiBackendClient {
    suspend fun queryEducationalGuidance(
        question: String,
        languageCode: String
    ): Result<AiGuidanceResponse>
}

class FoundationOfflineAiClient : SecureAiBackendClient {
    override suspend fun queryEducationalGuidance(
        question: String,
        languageCode: String
    ): Result<AiGuidanceResponse> = Result.failure(
        IllegalStateException("AI module scheduled for future phase via secure backend.")
    )
}`
  },
  {
    path: 'android/app/src/test/java/com/noorai/app/OfflineAstronomyCalculatorTest.kt',
    layer: 'Automated JUnit Tests',
    purpose: 'Verifies offline Qibla great-circle bearings, chronological prayer ordering, and honest AI failure behavior.',
    snippet: `@Test
fun qiblaBearingFromLondonPointsSoutheastTowardMakkah() {
    val bearing = OfflineAstronomyCalculator.calculateQiblaBearing(51.5072, -0.1276)
    assertTrue(bearing in 117.0..121.0)
}

@Test
fun prayerTimesStayChronologicallyOrderedOffline() {
    val karachi = OfflineContentRepository.worldCities.first { it.id == "karachi" }
    val snapshot = OfflineAstronomyCalculator.computePrayerTimes(karachi, LocalDate.of(2026, 6, 15))
    assertTrue(snapshot.fajr < snapshot.sunrise && snapshot.maghrib < snapshot.isha)
}`
  },
  {
    path: 'android/app/src/main/java/com/noorai/app/core/designsystem/Type.kt',
    layer: 'Phase 2.1 · Indo-Pak Quran Typography',
    purpose: 'Registers DigitalKhatt IndoPak Regular (SIL OFL 1.1) as NoorIndoPakQuranFontFamily for primary Quranic rendering.',
    snippet: `val NoorIndoPakQuranFontFamily = FontFamily(
    Font(R.font.digitalkhatt_indopak, FontWeight.Normal)
)`
  },
  {
    path: 'android/app/src/main/java/com/noorai/app/core/data/QuranAssetRepository.kt',
    layer: 'Phase 2.1 · Indo-Pak Quran Offline Repository',
    purpose: 'Parses bundled 114-Surah / 30-Juz / 6,236-verse DigitalKhatt Indo-Pak + Al-Muyassar + Urdu/English JSON from assets/quran/quran_complete.json.',
    snippet: `suspend fun loadCompleteQuran(): Result<QuranDataset> = withContext(Dispatchers.IO) {
    cachedDataset?.let { return@withContext Result.success(it) }
    runCatching {
        val rawJson = streamOpener().bufferedReader(Charsets.UTF_8).use { it.readText() }
        val parsed = parseDatasetJson(rawJson)
        cachedDataset = parsed
        parsed
    }
}`
  },
  {
    path: 'android/app/src/main/java/com/noorai/app/feature/quran/QuranViewModel.kt',
    layer: 'Phase 2.1 · Independent Translation & Font State',
    purpose: 'Manages Show/Hide translation toggle, independent Urdu/English/Arabic language selection, separate Arabic & translation font sizes, and DataStore persistence.',
    snippet: `fun setTranslationVisible(visible: Boolean) {
    _uiState.update { it.copy(translationVisible = visible) }
    viewModelScope.launch { preferencesStore.setTranslationVisible(visible) }
}

fun selectTranslationLanguage(language: QuranTranslationLanguage) {
    val defaultOption = QuranTranslationOption.entries.first { it.languageGroup == language }
    selectPrimaryTranslation(defaultOption)
}`
  },
  {
    path: 'android/app/src/test/java/com/noorai/app/QuranRepositoryTest.kt',
    layer: 'Phase 2.1 · Quran & Indo-Pak Integrity Tests',
    purpose: 'Verifies all 114 Surahs, 30 Juz, 6,236 verses, DigitalKhatt Indo-Pak font asset, Arabic Al-Muyassar, Urdu/English RTL/LTR metadata, and bookmarks.',
    snippet: `@Test
fun bundledDatasetContainsAll114Surahs30JuzAnd6236Verses() = runBlocking {
    val dataset = openBundledAsset().loadCompleteQuran().getOrThrow()
    assertEquals(114, dataset.surahs.size)
    assertEquals(30, dataset.juzList.size)
    assertEquals(6236, dataset.verses.size)
    assertTrue(dataset.verses.all { it.arMuyassar.isNotBlank() })
}`
  }
];
