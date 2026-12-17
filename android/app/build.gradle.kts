import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
}

// The game is the static bundle in ../../dist (python build.py dist). It is rebuilt before every Android build
// unless -PskipWeb is given; -Ppython=<path> picks the Python interpreter.
val gameRoot = rootDir.parentFile
val dist = File(gameRoot, "dist")
val buildWeb = tasks.register<Exec>("buildWeb") {
    val py = (findProperty("python") as String?)
        ?: if (System.getProperty("os.name").lowercase().contains("windows")) "python" else "python3"
    workingDir = gameRoot
    commandLine(py, "build.py", "dist")
    onlyIf { !project.hasProperty("skipWeb") }
}
tasks.named("preBuild") { dependsOn(buildWeb) }

// Release signing: android/keystore.properties (never committed) with storeFile, storePassword, keyAlias, keyPassword.
// Without it, bundleRelease writes an unsigned bundle.
val ks = Properties().apply {
    val f = rootProject.file("keystore.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}

android {
    namespace = "com.nizal.shafaq"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.nizal.shafaq"
        minSdk = 24
        targetSdk = 36
        versionCode = 3
        versionName = "1.2"
    }

    signingConfigs {
        if (ks.getProperty("storeFile") != null) create("release") {
            storeFile = rootProject.file(ks.getProperty("storeFile"))
            storePassword = ks.getProperty("storePassword")
            keyAlias = ks.getProperty("keyAlias")
            keyPassword = ks.getProperty("keyPassword")
        }
    }

    buildTypes {
        // Debug builds are a separate test app (com.nizal.shafaq.test, Android's throwaway debug key), so they can sit
        // next to the store version and never need the release key: ./gradlew assembleDebug
        debug {
            applicationIdSuffix = ".test"
            versionNameSuffix = "-test"
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfigs.findByName("release")?.let { signingConfig = it }
        }
    }

    sourceSets.getByName("main").assets.directories.add(dist.path)

    androidResources {
        // fonts and images are already compressed; the 5.5 MB bodies.js compresses well, so keep it compressed
        noCompress += listOf("woff2", "webp")
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    buildFeatures {
        buildConfig = false
    }
}

dependencies {
    implementation(libs.androidx.activity)
    implementation(libs.androidx.core)
    implementation(libs.androidx.webkit)
}
