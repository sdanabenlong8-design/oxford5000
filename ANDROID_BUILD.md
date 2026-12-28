# Oxford 5000 · Android 工程说明

网页版 PWA 仍位于仓库根目录；Android 工程位于 `android/`，Capacitor 配置和网页源文件位于 `www/` 与 `capacitor.config.json`。

## 本地打开

用 Android Studio 打开 `android/` 目录。

- 项目已固定 JDK 21：`org.gradle.java.home=C:\\Program Files\\Zulu\\zulu-21`
- Android SDK：Android 16（API 36），minSdk 24
- Capacitor 8.7.2

## 修改网页后同步到 App

```powershell
npm install
npx cap copy android
```

`android/app/src/main/assets/public/` 是 `www/` 的构建产物，仓库中保留了一份可运行副本；修改 `www/` 后需要重新执行 `npx cap copy android`。

## 构建 Release

签名文件 `android/keystore.properties` 和 `android/*.keystore` 已被 `.gitignore` 忽略，不会提交到仓库。请从本地备份或安全位置恢复后再构建：

```powershell
$env:JAVA_HOME='C:\Program Files\Zulu\zulu-21'
$env:ANDROID_HOME='C:\Users\13621\AppData\Local\Android\Sdk'
cd android
.\gradlew.bat --no-daemon --console=plain assembleRelease
.\gradlew.bat --no-daemon --console=plain bundleRelease
```

产物：

- `android/app/build/outputs/apk/release/app-release.apk`
- `android/app/build/outputs/bundle/release/app-release.aab`

## 安全提示

- 签名 keystore 与密码只保存在本机，**不要上传到 GitHub**。
- 丢失签名 keystore 后无法覆盖更新已安装的 App，请长期备份。