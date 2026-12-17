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

// Release signing, never committed: environment variables SIGNING_STORE_FILE, SIGNING_STORE_PASSWORD, SIGNING_KEY_ALIAS,
// SIGNING_KEY_PASSWORD, or the same values in android/local.properties as signing.storeFile, signing.storePassword,
// signing.keyAlias, signing.keyPassword. Without them, bundleRelease writes an unsigned bundle.
val localProps = Properties().apply {
    val f = rootProject.file("local.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}
fun signing(env: String, key: String): String? = System.getenv(env) ?: localProps.getProperty("signing.$key")
val storePath = signing("SIGNING_STORE_FILE", "storeFile")

android {
    namespace = "com.duskbreaker.game"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.duskbreaker.game"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "2.0"
    }

    signingConfigs {
        if (storePath != null) create("release") {
            storeFile = rootProject.file(storePath)
            storePassword = signing("SIGNING_STORE_PASSWORD", "storePassword")
            keyAlias = signing("SIGNING_KEY_ALIAS", "keyAlias")
            keyPassword = signing("SIGNING_KEY_PASSWORD", "keyPassword")
        }
    }

    buildTypes {
        // Debug builds are a separate test app (com.duskbreaker.game.test, Android's throwaway debug key), so they can sit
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
