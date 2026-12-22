package com.noorai.app.core.designsystem

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import com.noorai.app.core.model.SupportedLanguage
import com.noorai.app.core.model.TextScalePreference

data class NoorExtendedColors(
    val gold: Color,
    val goldSoft: Color,
    val surfaceElevated: Color,
    val hairline: Color
)

val LocalNoorColors = staticCompositionLocalOf {
    NoorExtendedColors(
        gold = NoorGoldLight,
        goldSoft = NoorGoldSoftLight,
        surfaceElevated = NoorSurfaceElevatedLight,
        hairline = NoorOutlineLight
    )
}

private val LightColors = lightColorScheme(
    primary = NoorEmeraldLight,
    onPrimary = Color.White,
    primaryContainer = NoorEmeraldContainerLight,
    onPrimaryContainer = NoorEmeraldLight,
    secondary = NoorNavy800,
    onSecondary = Color.White,
    tertiary = NoorGoldLight,
    onTertiary = Color.White,
    background = NoorCanvasLight,
    onBackground = NoorInkLight,
    surface = NoorSurfaceLight,
    onSurface = NoorInkLight,
    surfaceVariant = NoorSurfaceElevatedLight,
    onSurfaceVariant = NoorInkMutedLight,
    outline = NoorOutlineLight,
    error = NoorErrorLight
)

private val DarkColors = darkColorScheme(
    primary = NoorEmeraldDark,
    onPrimary = NoorNavy950,
    primaryContainer = NoorEmeraldContainerDark,
    onPrimaryContainer = Color(0xFFA7F3D0),
    secondary = NoorNavy700,
    onSecondary = NoorInkDark,
    tertiary = NoorGoldDark,
    onTertiary = NoorNavy950,
    background = NoorCanvasDark,
    onBackground = NoorInkDark,
    surface = NoorSurfaceDark,
    onSurface = NoorInkDark,
    surfaceVariant = NoorSurfaceElevatedDark,
    onSurfaceVariant = NoorInkMutedDark,
    outline = NoorOutlineDark,
    error = NoorErrorDark
)

@Composable
fun NoorTheme(
    darkTheme: Boolean,
    language: SupportedLanguage,
    textScale: TextScalePreference,
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColors else LightColors
    val extendedColors = if (darkTheme) {
        NoorExtendedColors(
            gold = NoorGoldDark,
            goldSoft = NoorGoldSoftDark,
            surfaceElevated = NoorSurfaceElevatedDark,
            hairline = NoorOutlineDark
        )
    } else {
        NoorExtendedColors(
            gold = NoorGoldLight,
            goldSoft = NoorGoldSoftLight,
            surfaceElevated = NoorSurfaceElevatedLight,
            hairline = NoorOutlineLight
        )
    }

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
}
