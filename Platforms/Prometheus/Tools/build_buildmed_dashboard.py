#!/usr/bin/env python3
"""Generate the BuildMed "Build machines" dashboard.

    cd Platforms/Prometheus
    python3 Tools/build_buildmed_dashboard.py

Writes Configuration/grafana/dashboards/buildmed/buildmed-build-machines.json,
which the `buildmed` provider loads into the BuildMed folder. The other three
dashboards in that folder came from the Grafana Cloud stack and are not
generated.

The two machines are Windows workstations scraped by windows_exporter in the
Prometheus `windows` job. Each carries an `unreal_drive` target label naming
the volume that holds its Unreal work tree; the panels below select that
volume explicitly so a query never depends on label_replace.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from dashlib import (  # noqa: E402
    Grid, MAP_UP_DOWN, TEMP_F, PCT_USED, PCT_LOAD, bargauge, dashboard, q, stat,
    thresholds, timeseries,
)

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "Configuration/grafana/dashboards/buildmed/buildmed-build-machines.json"

# host label -> Unreal volume. Keep in step with prometheus.yml and the
# "Unreal drive low on space" rule in buildmed-alerts.yaml.
MACHINES = {"jedi-pc": "E:", "andor": "D:"}

JOB = 'job="windows"'
UNREAL = " or ".join(
    'windows_logical_disk_%%s{%s,host="%s",volume="%s"}' % (JOB, h, v)
    for h, v in MACHINES.items()
)


def unreal(metric: str) -> str:
    return "(" + UNREAL.replace("%s", metric) + ")"


# Plain division matches on identical label sets, which free and size share.
FREE_PCT = "100 * %s / %s" % (unreal("free_bytes"), unreal("size_bytes"))

# Only the discrete NVIDIA card. Both machines also report the CPU's integrated
# Radeon, which idles at zero and would otherwise sit beside it as a second line.
NVIDIA = ' * on (host, luid) group_left () windows_gpu_info{%s,name=~"NVIDIA.*"}' % JOB

# Free space is good when high, so the colours run the other way from PCT_USED.
# Red under 15% matches the alert.
PCT_FREE = thresholds(("red", None), ("orange", 15), ("yellow", 25), ("green", 35))

BUILDMED_LINKS = [{
    "asDropdown": True, "icon": "external link", "includeVars": False,
    "keepTime": True, "tags": ["buildmed"], "targetBlank": False,
    "title": "BuildMed", "tooltip": "BuildMed dashboards", "type": "dashboards", "url": "",
}]


def build() -> dict:
    g = Grid()

    g.section("Status")
    g.add(stat("Exporter", [q('up{%s}' % JOB, "{{host}}", instant=True)],
               w=6, h=5, mappings=MAP_UP_DOWN, color_mode="background",
               desc="Down whenever the machine is off or asleep, which is routine. "
                    "The alert only fires when it drops while busy."))
    g.add(stat("Up since boot",
               [q("time() - windows_system_boot_time_timestamp{%s}" % JOB, "{{host}}", instant=True)],
               w=6, h=5, unit="s", decimals=0))
    g.add(stat("Unreal drive free", [q(FREE_PCT, "{{host}} {{volume}}", instant=True)],
               w=6, h=5, unit="percent", decimals=1, thr=PCT_FREE))
    g.add(stat("Unreal drive free space",
               [q(unreal("free_bytes"), "{{host}} {{volume}}", instant=True)],
               w=6, h=5, unit="bytes", decimals=0))

    g.section("CPU and memory")
    g.add(timeseries(
        "CPU busy",
        [q('100 * (1 - avg by (host) (rate(windows_cpu_time_seconds_total{%s,mode="idle"}[$__rate_interval])))' % JOB,
           "{{host}}")],
        w=12, unit="percent", maxv=100, thr=PCT_LOAD))
    g.add(timeseries(
        "Memory used",
        [q("100 * (1 - windows_memory_available_bytes{%s} / windows_memory_physical_total_bytes{%s})" % (JOB, JOB),
           "{{host}}")],
        w=12, unit="percent", maxv=100, thr=PCT_USED,
        desc="Measured against available memory, so standby cache counts as free."))

    g.section("Disk")
    g.add(bargauge("Unreal drive free", [q(FREE_PCT, "{{host}} {{volume}}", instant=True)],
                   w=8, h=8, thr=PCT_FREE, decimals=1))
    g.add(timeseries(
        "Disk read",
        [q("sum by (host) (rate(windows_physical_disk_read_bytes_total{%s}[$__rate_interval]))" % JOB,
           "{{host}}")],
        w=8, h=8, unit="Bps"))
    g.add(timeseries(
        "Disk write",
        [q("sum by (host) (rate(windows_physical_disk_write_bytes_total{%s}[$__rate_interval]))" % JOB,
           "{{host}}")],
        w=8, h=8, unit="Bps"))
    g.add(timeseries(
        "Unreal drive free space",
        [q(unreal("free_bytes"), "{{host}} {{volume}}")],
        w=24, h=7, unit="bytes"))

    g.section("GPU")
    g.add(timeseries(
        "GPU busy",
        [q("100 * max by (host) (sum by (host, luid, engtype, eng) "
           "(rate(windows_gpu_engine_time_seconds_total{%s}[$__rate_interval]))%s)" % (JOB, NVIDIA),
           "{{host}}")],
        w=12, unit="percent", maxv=100, thr=PCT_LOAD,
        desc="The busiest engine on the NVIDIA card, the same figure Task Manager shows."))
    g.add(timeseries(
        "GPU memory used",
        [q("max by (host) (windows_gpu_adapter_memory_dedicated_bytes{%s}%s)" % (JOB, NVIDIA), "{{host}}")],
        w=12, unit="bytes"))
    g.add(timeseries(
        "GPU temperature",
        [q("max by (host) (windows_gpu_temperature_celsius{%s}%s) * 9 / 5 + 32" % (JOB, NVIDIA), "{{host}}")],
        w=12, unit="fahrenheit", thr=TEMP_F, min_zero=False))
    g.add(timeseries(
        "GPU power",
        [q("100 * max by (host) (windows_gpu_power_usage_ratio{%s}%s)" % (JOB, NVIDIA), "{{host}}")],
        w=12, unit="percent", desc="Share of the card's rated board power."))

    return dashboard("buildmed-build-machines", "Build machines", g,
                     tags=["buildmed", "build-machines"], refresh="1m",
                     time_from="now-24h", links=BUILDMED_LINKS)


def main() -> int:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    d = build()
    OUT.write_text(json.dumps(d, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("wrote %s (%d panels)" % (OUT.relative_to(ROOT),
                                    sum(1 for p in d["panels"] if p["type"] != "row")))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
