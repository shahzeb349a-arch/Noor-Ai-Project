package com.noorai.app.core.designsystem

import androidx.compose.material3.Typography
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDirection
import androidx.compose.ui.unit.sp
import com.noorai.app.R

const val INDOPAK_FONT_FEATURE_SETTINGS = "kern, liga, calt, mark, mkmk"

/**
 * Traditional South Asian / Indo-Pakistani Mushaf font (SIL OFL 1.1).
 * Bundled in res/font/digitalkhatt_indopak.otf for 100% offline rendering.
 */
val NoorIndoPakQuranFontFamily = FontFamily(
    Font(resId = R.font.digitalkhatt_indopak, weight = FontWeight.Normal)
)

fun indoPakArabicTextStyle(
    fontSizeSp: Int,
    lineHeightSp: Int,
    textAlign: TextAlign = TextAlign.Right,
    color: Color = Color.Unspecified
): TextStyle = TextStyle(
    fontFamily = NoorIndoPakQuranFontFamily,
    fontWeight = FontWeight.Normal,
    fontSize = fontSizeSp.sp,
    lineHeight = lineHeightSp.sp,
    textAlign = textAlign,
    textDirection = TextDirection.Rtl,
    fontFeatureSettings = INDOPAK_FONT_FEATURE_SETTINGS,
    color = color
)

fun createNoorTypography(scaleMultiplier: Float = 1.0f): Typography {
    fun scaled(spValue: Int) = (spValue * scaleMultiplier).sp

    return Typography(
        displaySmall = TextStyle(
            fontFamily = FontFamily.Serif,
            fontWeight = FontWeight.SemiBold,
            fontSize = scaled(30),
            lineHeight = scaled(38)
        ),
        headlineMedium = TextStyle(
            fontFamily = FontFamily.Serif,
            fontWeight = FontWeight.SemiBold,
            fontSize = scaled(24),
            lineHeight = scaled(32)
        ),
        titleLarge = TextStyle(
            fontFamily = FontFamily.SansSerif,
            fontWeight = FontWeight.SemiBold,
            fontSize = scaled(20),
            lineHeight = scaled(28)
        ),
        titleMedium = TextStyle(
            fontFamily = FontFamily.SansSerif,
            fontWeight = FontWeight.SemiBold,
            fontSize = scaled(16),
            lineHeight = scaled(24)
        ),
        bodyLarge = TextStyle(
            fontFamily = FontFamily.SansSerif,
            fontWeight = FontWeight.Normal,
            fontSize = scaled(16),
            lineHeight = scaled(25)
        ),
        bodyMedium = TextStyle(
            fontFamily = FontFamily.SansSerif,
            fontWeight = FontWeight.Normal,
            fontSize = scaled(14),
            lineHeight = scaled(21)
        ),
        labelLarge = TextStyle(
            fontFamily = FontFamily.SansSerif,
            fontWeight = FontWeight.SemiBold,
            fontSize = scaled(14),
            lineHeight = scaled(20)
        ),
        labelMedium = TextStyle(
            fontFamily = FontFamily.SansSerif,
            fontWeight = FontWeight.Medium,
            fontSize = scaled(12),
            lineHeight = scaled(16)
        )
    )
}
