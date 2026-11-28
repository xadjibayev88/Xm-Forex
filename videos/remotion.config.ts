import { Config } from "@remotion/cli/config";

// The container's preinstalled headless shell (Remotion's own download is not needed).
Config.setBrowserExecutable("/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell");
Config.setVideoImageFormat("jpeg");
