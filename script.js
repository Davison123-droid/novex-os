const terminal = document.querySelector("#terminal");
const installer = document.querySelector("#installer");
const boot = document.querySelector("#boot");
const desktop = document.querySelector("#desktop");
const installOutput = document.querySelector("#install-output");
const installPrompt = document.querySelector("#install-prompt");
const bootOutput = document.querySelector("#boot-output");
const sessionOutput = document.querySelector("#session-output");
const commandInput = document.querySelector("#command-input");
const prompt = document.querySelector("#prompt");

const state = {
  cwd: "~",
  history: [],
  historyIndex: 0,
  installed: false,
  packages: [],
  secureMode: false,
};

const logo = [
  "  _   _  _____  _   _  _____  __  ",
  " | \\ | |/ _ \\ \\| | |/ / _ \\ \\ \\ ",
  " |  \\| | | | \\   | ' / | | | | |",
  " | |\\  | |_| |\\  | . \\ |_| |_| |",
  " |_| \\_|\\___/ | \\_|_|\\_\\___/(_)",
  "",
  "              NOVEX OS",
].join("\n");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function appendHtml(container, html, className = "") {
  const line = document.createElement("div");
  line.className = `line ${className}`;
  line.innerHTML = html;
  container.appendChild(line);
  container.parentElement.scrollTop = container.parentElement.scrollHeight;
}

function appendText(container, text, className = "") {
  appendHtml(container, escapeHtml(text), className);
}

async function streamLines(container, lines, delay = 26) {
  for (const [text, className] of lines) {
    appendText(container, text, className);
    await sleep(delay);
  }
}

async function runInstaller() {
  state.installed = false;
  boot.hidden = true;
  desktop.hidden = true;
  installer.hidden = false;
  installOutput.textContent = "";

  await streamLines(
    installOutput,
    [
      ["Novex System Installer v1.0", "accent"],
      ["", ""],
      ["Checking Android runtime...", "muted"],
      ["[ OK ] Kernel bridge available", "accent"],
      ["[ OK ] Filesystem mounted", "accent"],
      ["[ OK ] Network interfaces detected", "accent"],
      ["[ OK ] Bluetooth adapter linked", "accent"],
      ["", ""],
      ["Preparing Novex packages...", "muted"],
      ["Downloading core-utils ............ 100%", ""],
      ["Downloading python-runtime ........ 100%", ""],
      ["Downloading network-tools .......... 100%", ""],
      ["Downloading system-manager .......... 100%", ""],
      ["", ""],
      ["Installation complete.", "accent"],
      ["Press Enter to continue.", ""],
    ],
    42,
  );
  installPrompt.hidden = false;
  installPrompt.querySelector(".cursor").style.display = "inline-block";
}

async function runBoot() {
  installer.hidden = true;
  desktop.hidden = true;
  boot.hidden = false;
  bootOutput.textContent = "";

  await streamLines(
    bootOutput,
    [
      ["Novex BIOS 1.0.4", "muted"],
      ["Initializing hardware abstraction layer", "muted"],
      ["Loading mounted filesystems...", ""],
      ["Starting network services...", ""],
      ["Starting bluetooth service...", ""],
      ["Starting package manager...", ""],
      ["", ""],
    ],
    34,
  );

  await sleep(150);
  bootOutput.innerHTML = "";
  const logoLine = document.createElement("div");
  logoLine.className = "logo";
  logoLine.textContent = logo;
  bootOutput.appendChild(logoLine);
  appendText(bootOutput, "Novex OS 1.0.4", "accent");
  appendText(bootOutput, "Android terminal environment", "muted");
  appendText(bootOutput, "");
  appendText(bootOutput, "Type 'help' to list commands.", "");

  await sleep(420);
  boot.hidden = true;
  desktop.hidden = false;
  commandInput.focus();
  appendText(sessionOutput, "Novex OS ready.");
  appendText(sessionOutput, "Session: novex@android  Directory: ~", "muted");
  appendText(sessionOutput, "");
}

function helpText() {
  return [
    ["NOVEX COMMANDS", "accent"],
    ["", ""],
    ["net <command>        Network tools", ""],
    ["bt <command>         Bluetooth tools", ""],
    ["sys <command>        Device and filesystem information", ""],
    ["apps                 List Android applications", ""],
    ["launch <package>     Launch an Android application", ""],
    ["install <owner/repo> Download a GitHub package", ""],
    ["search <query>       Search GitHub repositories", ""],
    ["search scripts <query> Search GitHub script repositories", ""],
    ["update               Refresh installed packages", ""],
    ["run <name>           Run a package script", ""],
    ["py [code]            Python runtime", ""],
    ["sec <command>        Security toolkit", ""],
    ["ls, cd, pwd, cat, grep, find, which, history, clear", ""],
    ["uname, id, date, uptime, df, free, ps, echo, whoami", ""],
    ["reboot               Restart Novex", ""],
    [" /back               Return to Android", ""],
  ];
}

function printTable(container, rows) {
  rows.forEach((row) => appendText(container, row));
}

async function handleCommand(raw) {
  const command = raw.trim();
  if (!command) return;

  state.history.push(command);
  state.historyIndex = state.history.length;
  appendText(sessionOutput, `${prompt.textContent} ${command}`);

  const parts = command.match(/(?:[^\s"]+|"[^"]*")+/g) || [];
  const argv = parts.map((part) => part.replace(/^"|"$/g, ""));
  const cmd = argv[0]?.toLowerCase();
  const args = argv.slice(1);

  switch (cmd) {
    case "help":
      helpText().forEach(([text, cls]) => appendText(sessionOutput, text, cls));
      break;
    case "clear":
      sessionOutput.textContent = "";
      break;
    case "echo":
      appendText(sessionOutput, args.join(" "));
      break;
    case "whoami":
      appendText(sessionOutput, "novex");
      break;
    case "pwd":
      appendText(sessionOutput, state.cwd === "~" ? "/storage/emulated/0/Novex" : state.cwd);
      break;
    case "ls":
      printTable(sessionOutput, [
        "drwxr-xr-x  packages/",
        "drwxr-xr-x  projects/",
        "-rw-r--r--  readme.txt",
        "-rw-r--r--  novex.conf",
      ]);
      break;
    case "cd":
      if (!args[0] || args[0] === "~" || args[0] === "/") state.cwd = "~";
      else if (args[0] === "..") state.cwd = "~";
      else state.cwd = args[0];
      prompt.textContent = `novex@android:${state.cwd}$`;
      break;
    case "cat":
      if (!args[0]) appendText(sessionOutput, "cat: missing file operand", "error");
      else if (args[0].includes("readme")) {
        appendText(sessionOutput, "Novex OS\nA terminal environment for Android.");
      } else {
        appendText(sessionOutput, `cat: ${args[0]}: No such file or directory`, "error");
      }
      break;
    case "grep":
      if (args.length < 2) appendText(sessionOutput, "usage: grep <pattern> <file>", "error");
      else appendText(sessionOutput, "No matching lines in the virtual filesystem.");
      break;
    case "find":
      handleFind(args);
      break;
    case "which":
      handleWhich(args);
      break;
    case "history":
      state.history.forEach((entry, index) => appendText(sessionOutput, `${index + 1}  ${entry}`));
      break;
    case "uname":
      appendText(sessionOutput, args.includes("-a")
        ? "Linux novex 5.10.0-android arm64 Android"
        : "Linux");
      break;
    case "id":
      appendText(sessionOutput, "uid=1000(novex) gid=1000(novex) groups=1000(novex)");
      break;
    case "date":
      appendText(sessionOutput, new Date().toString());
      break;
    case "uptime":
      appendText(sessionOutput, "up 2 days, 4 hours, 18 minutes, 1 user");
      break;
    case "df":
      printTable(sessionOutput, ["Filesystem      Size  Used  Avail  Use%", "/data           128G   61G    67G   48%"]);
      break;
    case "free":
      printTable(sessionOutput, ["              total        used        free", "Mem:       8192 MB     4112 MB     4080 MB"]);
      break;
    case "ps":
      handleSystem(["processes"]);
      break;
    case "net":
      handleNet(args);
      break;
    case "bt":
      handleBluetooth(args);
      break;
    case "sys":
      handleSystem(args);
      break;
    case "apps":
      handleApps();
      break;
    case "launch":
      if (!args[0]) appendText(sessionOutput, "usage: launch <package>", "error");
      else appendText(sessionOutput, `Launching ${args[0]}...`, "accent");
      break;
    case "install":
      handleInstall(args);
      break;
    case "search":
      await handleSearch(args);
      break;
    case "update":
      appendText(sessionOutput, "Checking package indexes...");
      await sleep(250);
      appendText(sessionOutput, "All Novex packages are up to date.", "accent");
      break;
    case "run":
      if (!args[0]) appendText(sessionOutput, "usage: run <package>", "error");
      else appendText(sessionOutput, `Starting ${args[0]}...`);
      break;
    case "py":
      if (!args.length) appendText(sessionOutput, "Python 3.12.2 (Novex runtime)");
      else {
        try {
          appendText(sessionOutput, String(await (new AsyncFunction("args", "return (" + args.join(" ") + ");")(args))));
        } catch (error) {
          appendText(sessionOutput, `Python: ${error.message}`, "error");
        }
      }
      break;
    case "sec":
      handleSecurity(args);
      break;
    case "reboot":
      appendText(sessionOutput, "Restarting Novex OS...", "warning");
      await sleep(500);
      sessionOutput.textContent = "";
      await runBoot();
      break;
    case "/back":
      appendText(sessionOutput, "Returning to Android...", "accent");
      await sleep(350);
      appendText(sessionOutput, "Novex remains active in this app.", "muted");
      break;
    default:
      appendText(sessionOutput, `${cmd}: command not found`, "error");
  }
}

function handleNet(args) {
  const sub = args[0];
  if (!sub) {
    printTable(sessionOutput, [
      "ip         Network interface configuration",
      "wifi       Wireless connection status",
      "public     Public IP lookup",
      "ping       ICMP reachability",
      "dns        DNS lookup",
      "whois      Domain registration data",
      "ports      Scan common ports",
      "headers    Inspect HTTP response headers",
    ]);
  } else if (sub === "ip") {
    printTable(sessionOutput, ["wlan0: 192.168.1.42/24", "inet: 192.168.1.42", "gateway: 192.168.1.1"]);
  } else if (sub === "wifi") {
    printTable(sessionOutput, ["Interface: wlan0", "Status: connected", "SSID: Novex Network", "Signal: -42 dBm"]);
  } else if (sub === "public") {
    appendText(sessionOutput, "Public IP: 203.0.113.42", "accent");
  } else if (sub === "ping") {
    appendText(sessionOutput, `PING ${args[1] || "1.1.1.1"}: 56 data bytes`);
    ["1.1.1.1", "1.1.1.1", "1.1.1.1", "1.1.1.1"].forEach((host, i) => {
      appendText(sessionOutput, `64 bytes from ${host}: icmp_seq=${i + 1} ttl=57 time=${(12 + i * 2).toFixed(1)} ms`);
    });
  } else if (sub === "dns") {
    appendText(sessionOutput, `${args[1] || "example.com"}  A  93.184.216.34`);
  } else if (sub === "whois") {
    appendText(sessionOutput, "Registrar: Example Registrar", "muted");
    appendText(sessionOutput, "Name servers: ns1.example.net / ns2.example.net");
  } else if (sub === "ports") {
    appendText(sessionOutput, `Scanning ${args[1] || "127.0.0.1"} common ports...`);
    printTable(sessionOutput, ["22/tcp    open", "80/tcp    open", "443/tcp   open"]);
  } else if (sub === "headers") {
    printTable(sessionOutput, [
      `GET ${args[1] || "https://example.com"} HTTP/1.1`,
      "HTTP/1.1 200 OK",
      "Content-Type: text/html",
      "Cache-Control: max-age=300",
      "Server: Novex Demo",
    ]);
  } else {
    appendText(sessionOutput, `Unknown net command: ${sub}`, "error");
  }
}

function handleBluetooth(args) {
  const sub = args[0];
  if (!sub || sub === "status") {
    printTable(sessionOutput, ["Bluetooth: enabled", "Radio: active", "Discoverable: no"]);
  } else if (sub === "paired") {
    printTable(sessionOutput, ["Nova Buds          Connected", "Pixel Watch        Paired", "Workshop Speaker   Paired"]);
  } else if (sub === "scan") {
    appendText(sessionOutput, "Scanning nearby devices...");
    printTable(sessionOutput, ["AA:4B:11:--  Keyboard Pro", "78:22:CD:--  Fitness Band", "C4:19:7E:--  Bluetooth Speaker"]);
  } else {
    appendText(sessionOutput, `Unknown bt command: ${sub}`, "error");
  }
}

function handleSystem(args) {
  const sub = args[0];
  if (!sub || sub === "info") {
    printTable(sessionOutput, [
      "Novex OS 1.0.4",
      "Architecture: arm64-v8a",
      "Runtime: Android",
      "Shell: novexsh",
    ]);
  } else if (sub === "disk") {
    printTable(sessionOutput, ["Filesystem      Size  Used  Avail  Use%", "/data           128G   61G    67G   48%"]);
  } else if (sub === "memory") {
    printTable(sessionOutput, ["Mem:    8192 MB total", "Used:   4112 MB", "Free:   4080 MB"]);
  } else if (sub === "processes") {
    printTable(sessionOutput, ["  PID  NAME", "    1  novex-system", "  248  novex-shell", "  731  package-manager"]);
  } else if (sub === "list") {
    appendText(sessionOutput, "readme.txt  novex.conf  packages/  projects/");
  } else if (sub === "search") {
    appendText(sessionOutput, `Searching virtual filesystem for "${args.slice(1).join(" ")}"...`);
  } else {
    appendText(sessionOutput, `Unknown sys command: ${sub}`, "error");
  }
}

function handleApps() {
  printTable(sessionOutput, [
    "com.android.settings       Settings",
    "com.android.chrome         Chrome",
    "com.termux                 Termux",
    "com.whatsapp              WhatsApp",
  ]);
}

function handleFind(args) {
  const nameIndex = args.indexOf("-name");
  if (nameIndex < 0 || !args[nameIndex + 1]) {
    appendText(sessionOutput, "usage: find <directory> -name <pattern>", "error");
    return;
  }
  const pattern = args[nameIndex + 1].replaceAll("*", "").toLowerCase();
  const files = ["readme.txt", "novex.conf", "packages/", "projects/"];
  const matches = files.filter((file) => file.toLowerCase().includes(pattern));
  if (matches.length) matches.forEach((file) => appendText(sessionOutput, file));
  else appendText(sessionOutput, "No matching files.");
}

function handleWhich(args) {
  const commands = new Set([
    "cat", "cd", "clear", "date", "df", "echo", "find", "free", "grep",
    "history", "id", "ls", "ps", "pwd", "uname", "uptime", "whoami", "which",
  ]);
  if (!args.length) {
    appendText(sessionOutput, "usage: which <command>", "error");
    return;
  }
  args.forEach((name) => appendText(
    sessionOutput,
    commands.has(name) ? `/system/bin/${name}` : `${name} not found`,
    commands.has(name) ? "" : "error",
  ));
}

function handleInstall(args) {
  if (!args[0] || !args[0].includes("/")) {
    appendText(sessionOutput, "usage: install owner/repo", "error");
    return;
  }
  const name = args[0];
  appendText(sessionOutput, `Cloning github:${name}...`);
  state.packages.push(name);
  appendText(sessionOutput, `Installed ${name} to /Novex/packages/${name.split("/")[1]}`, "accent");
}

function appendRepositoryResult(repo) {
  const row = document.createElement("div");
  row.className = "line";
  const link = document.createElement("a");
  link.href = repo.html_url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = repo.full_name;
  link.style.color = "#67f7bd";
  row.appendChild(link);
  sessionOutput.appendChild(row);
  appendText(sessionOutput, `  ${repo.description || "No description"} | ${repo.language || "Unknown"} | ★ ${repo.stargazers_count}`);
  sessionOutput.parentElement.scrollTop = sessionOutput.parentElement.scrollHeight;
}

async function handleSearch(args) {
  if (!args.length) {
    appendText(sessionOutput, "usage: search <query> | search scripts <query>", "error");
    return;
  }
  const scriptSearch = args[0].toLowerCase() === "scripts";
  const terms = (scriptSearch ? args.slice(1) : args).join(" ").trim();
  if (!terms) {
    appendText(sessionOutput, "usage: search scripts <query>", "error");
    return;
  }

  const query = scriptSearch
    ? `${terms} script in:name,description,readme`
    : `${terms} in:name,description,readme`;
  appendText(sessionOutput, `Searching GitHub ${scriptSearch ? "script repositories" : "repositories"} for "${terms}"...`, "muted");

  try {
    const response = await fetch(
      `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=6`,
      { headers: { Accept: "application/vnd.github+json" } },
    );
    if (!response.ok) {
      const reason = response.status === 403
        ? "GitHub search rate limit reached. Try again later."
        : `GitHub search failed (HTTP ${response.status}).`;
      appendText(sessionOutput, reason, "error");
      return;
    }

    const result = await response.json();
    if (!result.items?.length) {
      appendText(sessionOutput, "No repositories found.", "muted");
      return;
    }
    result.items.forEach(appendRepositoryResult);
  } catch (error) {
    appendText(sessionOutput, `GitHub search unavailable: ${error.message}`, "error");
  }
}

function handleSecurity(args) {
  const sub = args[0];
  if (!sub) {
    printTable(sessionOutput, [
      "scanner        Run the built-in authorized security scanner",
      "get sqlmap     Install SQLMap",
      "status         Show toolkit status",
    ]);
  } else if (sub === "scanner") {
    appendText(sessionOutput, "Target authorization required. Demo mode active.");
    appendText(sessionOutput, "Surface scan complete: 3 informational findings.", "accent");
  } else if (sub === "get" && args[1] === "sqlmap") {
    appendText(sessionOutput, "Downloading sqlmap package...");
    appendText(sessionOutput, "Installed. Use only on systems you are authorized to test.", "warning");
  } else if (sub === "status") {
    appendText(sessionOutput, "Scanner: ready", "accent");
    appendText(sessionOutput, "SQLMap: available", "accent");
  } else {
    appendText(sessionOutput, `Unknown sec command: ${sub}`, "error");
  }
}

commandInput.addEventListener("keydown", async (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    const value = commandInput.value;
    commandInput.value = "";
    await handleCommand(value);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    if (state.historyIndex > 0) state.historyIndex -= 1;
    commandInput.value = state.history[state.historyIndex] || "";
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    if (state.historyIndex < state.history.length) state.historyIndex += 1;
    commandInput.value = state.history[state.historyIndex] || "";
  }
});

document.addEventListener("keydown", (event) => {
  if (!desktop.hidden && document.activeElement !== commandInput) {
    commandInput.focus();
  }
  if (!installer.hidden && event.key === "Enter") {
    localStorage.setItem("novex-installed", "true");
    runBoot();
  }
});

terminal.addEventListener("click", () => {
  if (!desktop.hidden) commandInput.focus();
});

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

if (localStorage.getItem("novex-installed") === "true") {
  runBoot();
} else {
  runInstaller();
}
