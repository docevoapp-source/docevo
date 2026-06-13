#!/usr/bin/env bash
set -e

ADB="/home/harry/Android/Sdk/platform-tools/adb"
VENDOR_ID="22d9"

echo "==> Setting up udev rules for OPPO device..."
# udev rule: set permissions AND disable USB autosuspend on plug-in
cat <<'UDEV' | sudo tee /etc/udev/rules.d/51-android.rules > /dev/null
SUBSYSTEM=="usb", ATTR{idVendor}=="22d9", MODE="0666", GROUP="plugdev"
ACTION=="add", SUBSYSTEM=="usb", ATTR{idVendor}=="22d9", TEST=="power/control", ATTR{power/control}="on"
UDEV
sudo chmod a+r /etc/udev/rules.d/51-android.rules
sudo udevadm control --reload-rules
sudo udevadm trigger

echo ""
echo "==> Disabling USB autosuspend for connected OPPO device..."
for devpath in /sys/bus/usb/devices/*/; do
  if [ -f "$devpath/idVendor" ] && [ "$(cat "$devpath/idVendor" 2>/dev/null)" = "$VENDOR_ID" ]; then
    if [ -f "$devpath/power/control" ]; then
      echo "on" | sudo tee "$devpath/power/control" > /dev/null
      echo "   Set power/control=on for $(basename "$devpath")"
    fi
    if [ -f "$devpath/power/autosuspend" ]; then
      echo "-1" | sudo tee "$devpath/power/autosuspend" > /dev/null
      echo "   Set autosuspend=-1 for $(basename "$devpath")"
    fi
  fi
done

echo ""
echo "==> Restarting ADB server..."
"$ADB" kill-server
"$ADB" start-server

echo ""
echo "==> Waiting for device (unplug & replug your phone now if needed, then tap Allow)..."
"$ADB" wait-for-device

echo ""
echo "==> Connected devices:"
"$ADB" devices

echo ""
echo "==> Starting app on Android..."
npx expo run:android
