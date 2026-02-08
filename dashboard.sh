#!/bin/bash

# FastRead MVP Dashboard - Live Terminal Monitor
# Usage: ./dashboard.sh [refresh_seconds]

REFRESH=${1:-3}
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
ACTIVITY_FILE="$PROJECT_DIR/activity.json"
MVP_FILE="$PROJECT_DIR/MVP_PLANS.json"

# Colors
R="\033[0m"
B="\033[1m"
D="\033[2m"
RED="\033[31m"
GRN="\033[32m"
YEL="\033[33m"
BLU="\033[34m"
CYN="\033[36m"
WHT="\033[37m"
BGGRN="\033[42m"
BGGRY="\033[100m"
BGYEL="\033[43m"
BGRED="\033[41m"

if ! command -v jq &>/dev/null; then
    echo "jq is required. Install with: brew install jq"
    exit 1
fi

# Pre-cache: build all data as a single jq call to minimize disk reads
build_data() {
    MVP_DATA=$(jq -r '
        def phase_stats(p): [.tasks[] | select(.phase == p)] | {total: length, done: [.[] | select(.passes == true)] | length};
        {
            total: .total_tasks,
            passed: ([.tasks[] | select(.passes == true)] | length),
            p1: phase_stats(1), p2: phase_stats(2), p3: phase_stats(3), p4: phase_stats(4), p5: phase_stats(5),
            upcoming: ([.tasks[] | select(.passes == false)] | .[0:5] | [.[] | "\(.id)|\(.title)|\(.priority)"]),
            completed_titles: ([.tasks[] | select(.passes == true)] | [.[] | "\(.id)|\(.title)"])
        }
    ' "$MVP_FILE" 2>/dev/null)

    ACT_DATA=$(jq -r '{
        current_task: (.current_task // "N/A"),
        current_title: (.current_task_title // "N/A"),
        status: (.status // "unknown"),
        iteration: (.iteration // 0),
        completed: (.completed_tasks // []),
        log: ((.log // []) | .[-5:] | [.[] | "\(.timestamp[11:16])|\(.action)"])
    }' "$ACTIVITY_FILE" 2>/dev/null)
}

bar() {
    local pct=$1 w=$2 color=$3 i
    local filled=$(( pct * w / 100 ))
    local empty=$(( w - filled ))
    printf "%b" "$color"
    for ((i=0; i<filled; i++)); do printf "█"; done
    printf "%b" "$D"
    for ((i=0; i<empty; i++)); do printf "░"; done
    printf "%b" "$R"
}

pad_line() {
    # Print line then pad to terminal width to overwrite old content
    local content="$1"
    printf "%b" "$content"
    printf "\033[K\n"
}

render() {
    local cols=$(tput cols 2>/dev/null || echo 80)
    local bw=$(( cols - 30 ))
    (( bw > 60 )) && bw=60
    (( bw < 20 )) && bw=20
    local mbw=$(( bw - 10 ))
    (( mbw < 10 )) && mbw=10

    local sep=""
    for ((s=0; s<cols-4; s++)); do sep="${sep}─"; done

    build_data

    local total=$(echo "$MVP_DATA" | jq -r '.total')
    local passed=$(echo "$MVP_DATA" | jq -r '.passed')
    local overall_pct=0
    (( total > 0 )) && overall_pct=$(( passed * 100 / total ))

    local bar_color="$GRN"
    (( overall_pct < 25 )) && bar_color="$RED"
    (( overall_pct >= 25 && overall_pct < 50 )) && bar_color="$YEL"
    (( overall_pct >= 50 && overall_pct < 75 )) && bar_color="$CYN"

    # Move cursor to top-left, don't clear
    printf "\033[H"

    pad_line ""
    pad_line "  ${B}${CYN}  ⚡ F A S T R E A D${R}  ${D}MVP Dashboard${R}"
    pad_line "  ${D}${sep}${R}"
    pad_line ""
    pad_line "  ${B}${WHT} MVP PROGRESS ${R}  ${GRN}${passed}${R}${D} of ${R}${WHT}${total}${R}${D} tasks complete${R}"
    pad_line ""

    # Overall bar
    printf "  ${D}OVERALL  ${R}"
    bar "$overall_pct" "$bw" "$bar_color"
    printf " ${B}%3d%%${R}" "$overall_pct"
    printf "\033[K\n"

    pad_line ""
    pad_line "  ${D}${sep}${R}"
    pad_line "  ${B}${WHT} PHASES ${R}"
    pad_line ""

    local phase_names=("" "Cekirdek (Core)" "Icerik ve Kalibrasyon" "PDF ve Dosya Destegi" "Olcum ve Kisisellestirme" "Monetizasyon ve Yayin")
    local phase_icons=("" "🏗" "📐" "📄" "📊" "💰")

    for phase in 1 2 3 4 5; do
        local pt=$(echo "$MVP_DATA" | jq -r ".p${phase}.total")
        local pd=$(echo "$MVP_DATA" | jq -r ".p${phase}.done")
        local pp=0
        (( pt > 0 )) && pp=$(( pd * 100 / pt ))

        local pc="$D"
        (( pp == 100 )) && pc="$GRN"
        (( pp > 0 && pp < 100 )) && pc="$YEL"

        local icon="${phase_icons[$phase]}"
        local suffix="  ${D}○${R}"
        (( pp == 100 )) && suffix="  ${GRN}✓${R}"
        (( pp > 0 && pp < 100 )) && suffix="  ${YEL}◉${R}"

        printf "  %s  ${B}Phase %d${R} ${D}%-30s${R} " "$icon" "$phase" "${phase_names[$phase]}"
        bar "$pp" "$mbw" "$pc"
        printf " ${B}%d${R}/${D}%d${R}%b" "$pd" "$pt" "$suffix"
        printf "\033[K\n"
    done

    pad_line ""
    pad_line "  ${D}${sep}${R}"
    pad_line "  ${B}${WHT} CURRENT ACTIVITY ${R}"
    pad_line ""

    local ct=$(echo "$ACT_DATA" | jq -r '.current_task')
    local ctitle=$(echo "$ACT_DATA" | jq -r '.current_title')
    local st=$(echo "$ACT_DATA" | jq -r '.status')
    local iter=$(echo "$ACT_DATA" | jq -r '.iteration')

    local badge=""
    case "$st" in
        in_progress) badge="${BGYEL}${B} IN PROGRESS ${R}" ;;
        completed)   badge="${BGGRN}${B} COMPLETED ${R}" ;;
        blocked)     badge="${BGRED}${B} BLOCKED ${R}" ;;
        *)           badge="${BGGRY}${B} ${st} ${R}" ;;
    esac

    pad_line "  ${B}${CYN}${ct}${R}    ${WHT}${ctitle}${R}"
    pad_line "  ${D}Status:${R}    ${badge}    ${D}Iteration:${R} ${WHT}${iter}${R}"

    pad_line ""
    pad_line "  ${D}${sep}${R}"
    pad_line "  ${B}${WHT} COMPLETED TASKS ${R}"
    pad_line ""

    local comp_list
    comp_list=$(echo "$ACT_DATA" | jq -r '.completed[]')
    if [ -n "$comp_list" ]; then
        while IFS= read -r tid; do
            local ttitle
            ttitle=$(echo "$MVP_DATA" | jq -r --arg id "$tid" '.completed_titles[] | select(startswith($id + "|")) | split("|") | .[1]')
            [ -z "$ttitle" ] && ttitle=$(jq -r --arg id "$tid" '.tasks[] | select(.id == $id) | .title' "$MVP_FILE" 2>/dev/null)
            pad_line "  ${GRN}  ✓${R}  ${D}${tid}${R}    ${ttitle}"
        done <<< "$comp_list"
    else
        pad_line "  ${D}  No tasks completed yet${R}"
    fi

    pad_line ""
    pad_line "  ${D}${sep}${R}"
    pad_line "  ${B}${WHT} UPCOMING TASKS ${R}"
    pad_line ""

    local upcoming
    upcoming=$(echo "$MVP_DATA" | jq -r '.upcoming[]')
    if [ -n "$upcoming" ]; then
        while IFS='|' read -r uid utitle uprio; do
            local pb=""
            case "$uprio" in
                critical) pb="${RED}●${R}" ;;
                high)     pb="${YEL}●${R}" ;;
                medium)   pb="${BLU}●${R}" ;;
                *)        pb="${D}●${R}" ;;
            esac

            local mk="${D}  ○${R}"
            [ "$uid" = "$ct" ] && mk="${YEL}  ▶${R}"

            printf "  %b  ${D}%-8s${R}  %b %s" "$mk" "$uid" "$pb" "$utitle"
            printf "\033[K\n"
        done <<< "$upcoming"
    fi

    pad_line ""
    pad_line "  ${D}${sep}${R}"
    pad_line "  ${B}${WHT} RECENT LOG ${R}"
    pad_line ""

    local logs
    logs=$(echo "$ACT_DATA" | jq -r '.log[]')
    if [ -n "$logs" ]; then
        while IFS='|' read -r lts lact; do
            pad_line "  ${D}${lts}${R}  ${lact}"
        done <<< "$logs"
    fi

    pad_line ""
    pad_line "  ${D}${sep}${R}"
    local now=$(date '+%H:%M:%S')
    pad_line "  ${D}Last updated: ${now}  |  Refreshing every ${REFRESH}s  |  Ctrl+C to exit${R}"
    pad_line ""

    # Clear everything below current cursor position (removes stale lines)
    printf "\033[J"
}

# ── Main ──

# Hide cursor, clear screen once at start
tput civis 2>/dev/null
clear

trap 'tput cnorm 2>/dev/null; printf "\n  %b\n" "${CYN}Dashboard stopped.${R}"; exit 0' INT TERM

while true; do
    render
    sleep "$REFRESH"
done
