plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.noorai.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.noorai.app"
        minSdk = 26
        targetSdk = 35

        // Version overrides allow CI releases to enforce strictly increasing versionCode.
        val overrideVersionCode = (project.findProperty("noorVersionCode") as? String)?.toIntOrNull()
        val overrideVersionName = (project.findProperty("noorVersionName") as? String)?.takeIf { it.isNotBlank() }
        versionCode = overrideVersionCode ?: 1
        versionName = overrideVersionName ?: "1.0.0-foundation"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        resourceConfigurations += listOf("en", "ur", "ar")

        // GitHub Releases update source configured via Gradle properties or environment variables.
        // In GitHub Actions, these are populated automatically from the repository metadata.
        val ghOwner = (project.findProperty("noorGithubOwner") as? String)
            ?: System.getenv("NOOR_GITHUB_OWNER").orEmpty()
        val ghRepo = (project.findProperty("noorGithubRepo") as? String)
            ?: System.getenv("NOOR_GITHUB_REPO").orEmpty()
        buildConfigField("String", "UPDATE_GITHUB_OWNER", "\"${ghOwner.replace("\"", "")}\"")
        buildConfigField("String", "UPDATE_GITHUB_REPO", "\"${ghRepo.replace("\"", "")}\"")
    }

    val releaseStorePath = System.getenv("NOOR_KEYSTORE_PATH")
    val releaseStorePassword = System.getenv("NOOR_KEYSTORE_PASSWORD")
    val releaseKeyAlias = System.getenv("NOOR_KEY_ALIAS")
    val releaseKeyPassword = System.getenv("NOOR_KEY_PASSWORD")
    val hasReleaseSigning = !releaseStorePath.isNullOrBlank() &&
        !releaseStorePassword.isNullOrBlank() &&
        !releaseKeyAlias.isNullOrBlank() &&
        !releaseKeyPassword.isNullOrBlank() &&
        file(releaseStorePath).exists()

    signingConfigs {
        if (hasReleaseSigning) {
            create("release") {
                storeFile = file(releaseStorePath!!)
                storePassword = releaseStorePassword
                keyAlias = releaseKeyAlias
                keyPassword = releaseKeyPassword
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            if (hasReleaseSigning) {
                signingConfig = signingConfigs.getByName("release")
            }
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }

    lint {
        checkReleaseBuilds = true
        abortOnError = true
        warningsAsErrors = false
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material3.window.size)
    implementation(libs.androidx.material.icons.extended)
    implementation(libs.androidx.navigation.compose)
    implementation(libs.androidx.datastore.preferences)
    implementation(libs.kotlinx.coroutines.android)

    testImplementation(libs.junit)
    testImplementation(libs.org.json)
}
