package com.noorai.app.core.navigation

import androidx.annotation.StringRes
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Apps
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.MenuBook
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.ui.graphics.vector.ImageVector
import com.noorai.app.R

enum class NoorTopLevelDestination(
    val route: String,
    @StringRes val labelRes: Int,
    val icon: ImageVector
) {
    DASHBOARD("dashboard", R.string.nav_dashboard, Icons.Rounded.Home),
    QURAN("quran", R.string.nav_quran, Icons.Rounded.MenuBook),
    MODULES("modules", R.string.nav_modules, Icons.Rounded.Apps),
    ACCESSIBILITY("accessibility", R.string.nav_accessibility, Icons.Rounded.Tune)
}
