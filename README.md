# Novex OS

Novex OS is a terminal-style Android app prototype packaged as a WebView APK.
The APK requires Android 12 or later (minimum SDK 31) and targets Android 15
(SDK 35).
Each launch boots directly to the terminal. Type `/back` to close the app and
return to Android; the device Back button does not exit Novex.

## Download

The website's **Download APK** button downloads `novex-os.apk`.

## Commands

The prototype includes common shell-style commands such as `ls`, `cd`, `cat`,
`grep`, `find`, `which`, `history`, `uname`, `id`, `date`, `df`, `free`, and
`ps`. Use `help` in the terminal for the full list.

Use `search scripts <query>` to find public GitHub repositories by metadata.
Search results link to repositories; the app does not fetch or run their scripts.
GitHub API availability and unauthenticated rate limits apply.

Most system, network, and security-tool output is illustrative demo data. The
prototype is not a real shell, Android system inspector, or security scanner.
