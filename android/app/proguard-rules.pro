# Keep line numbers and source file names for readable stack traces in release builds.
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# Preserve Kotlin coroutines & DataStore reflection metadata if accessed dynamically.
-keepclassmembers class kotlinx.coroutines.** {
    volatile <fields>;
}

# Preserve NOOR AI domain and Quran models if serialized or inspected via reflection.
-keep class com.noorai.app.core.model.** { *; }
