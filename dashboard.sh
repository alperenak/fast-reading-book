#!/bin/bash

# FastRead MVP Dashboard - Live Terminal Monitor
# Usage: ./dashboard.sh [refresh_seconds]

REFRESH=${1:-3}
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
ACTIVITY_FILE="$PROJECT_DIR/activity.json"
MVP_FILE="$PROJECT_DIR/MVP_PLANS.json"

# Colors
RESET="\033[0m"
BOLD="\033[1m"
DIM="\033[2m"
RED="\033[31m"
GREEN="\033[32m"
YELLOW="\033[33m"
BLUE="\033[34m"
MAGENTA="\033[35m"
CYAN="\033[36m"
WHITE="\033[37m"
BG_GREEN="\033[42m"
BG_GRAY="\033[100m"
BG_BLUE="\033[44m"
BG_YELLOW="\033[43m"
BG_RED="\033[41m"

check_jq() {
    if ! command -v jq &> /dev/null; then
        echo "jq is required. Install with: brew install jq"
        exit 1
    fi
}

draw_progress_bar() {
    local percent=$1
    local width=$2
    local label=$3
    local color=$4
    local filled=$(( percent * width / 100 ))
    local empty=$(( width - filled ))

    printf "  ${DIM}%s${RESET} " "$label"
    printf "${color}"
    for ((i=0; i<filled; i++)); do printf "█"; done
    printf "${DIM}"
    for ((i=0; i<empty; i++)); do printf "░"; done
    printf "${RESET}"
    printf " ${BOLD}%3d%%${RESET}" "$percent"
}

draw_mini_bar() {
    local done=$1
    local total=$2
    local width=$3
    local color=$4
    local percent=0
    if [ "$total" -gt 0 ]; then
        percent=$(( done * 100 / total ))
    fi
    local filled=$(( percent * width / 100 ))
    local empty=$(( width - filled ))

    printf "${color}"
    for ((i=0; i<filled; i++)); do printf "█"; done
    printf "${DIM}"
    for ((i=0; i<empty; i++)); do printf "░"; done
    printf "${RESET} ${BOLD}%d${RESET}/${DIM}%d${RESET}" "$done" "$total"
}

render() {
    clear

    local cols=$(tput cols 2>/dev/null || echo 80)
    local bar_width=$(( cols - 30 ))
    if [ "$bar_width" -gt 60 ]; then bar_width=60; fi
    if [ "$bar_width" -lt 20 ]; then bar_width=20; fi

    # ── Header ──
    printf "\n"
    printf "  ${BOLD}${CYAN}  ⚡ F A S T R E A D${RESET}  ${DIM}MVP Dashboard${RESET}\n"
    printf "  ${DIM}$(printf '─%.0s' $(seq 1 $(( cols - 4 ))))${RESET}\n"

    # ── MVP Completion ──
    local total_tasks=$(jq '.total_tasks' "$MVP_FILE" 2>/dev/null)
    local passed_tasks=$(jq '[.tasks[] | select(.passes == true)] | length' "$MVP_FILE" 2>/dev/null)
    local overall_pct=0
    if [ "$total_tasks" -gt 0 ]; then
        overall_pct=$(( passed_tasks * 100 / total_tasks ))
    fi

    printf "\n"
    printf "  ${BOLD}${WHITE} MVP PROGRESS ${RESET}  ${GREEN}${passed_tasks}${RESET}${DIM} of ${RESET}${WHITE}${total_tasks}${RESET}${DIM} tasks complete${RESET}\n"
    printf "\n"

    # Overall bar
    local bar_color="${GREEN}"
    if [ "$overall_pct" -lt 25 ]; then bar_color="${RED}";
    elif [ "$overall_pct" -lt 50 ]; then bar_color="${YELLOW}";
    elif [ "$overall_pct" -lt 75 ]; then bar_color="${CYAN}"; fi

    draw_progress_bar "$overall_pct" "$bar_width" "OVERALL " "$bar_color"
    printf "\n\n"

    # ── Phase Breakdown ──
    printf "  ${DIM}$(printf '─%.0s' $(seq 1 $(( cols - 4 ))))${RESET}\n"
    printf "  ${BOLD}${WHITE} PHASES ${RESET}\n\n"

    local phase_names=("" "Cekirdek (Core)" "Icerik ve Kalibrasyon" "PDF ve Dosya Destegi" "Olcum ve Kisisellestirme" "Monetizasyon ve Yayin")
    local phase_icons=("" "🏗" "📐" "📄" "📊" "💰")
    local mini_bar_w=$(( bar_width - 10 ))
    if [ "$mini_bar_w" -lt 10 ]; then mini_bar_w=10; fi

    for phase in 1 2 3 4 5; do
        local phase_total=$(jq "[.tasks[] | select(.phase == $phase)] | length" "$MVP_FILE" 2>/dev/null)
        local phase_done=$(jq "[.tasks[] | select(.phase == $phase and .passes == true)] | length" "$MVP_FILE" 2>/dev/null)
        local phase_pct=0
        if [ "$phase_total" -gt 0 ]; then
            phase_pct=$(( phase_done * 100 / phase_total ))
        fi

        local pc="${DIM}"
        if [ "$phase_pct" -eq 100 ]; then pc="${GREEN}";
        elif [ "$phase_pct" -gt 0 ]; then pc="${YELLOW}"; fi

        printf "  ${phase_icons[$phase]}  ${BOLD}Phase %d${RESET} ${DIM}%-30s${RESET} " "$phase" "${phase_names[$phase]}"
        draw_mini_bar "$phase_done" "$phase_total" "$mini_bar_w" "$pc"

        if [ "$phase_pct" -eq 100 ]; then
            printf "  ${GREEN}✓${RESET}"
        elif [ "$phase_pct" -gt 0 ]; then
            printf "  ${YELLOW}◉${RESET}"
        else
            printf "  ${DIM}○${RESET}"
        fi
        printf "\n"
    done

    # ── Current Activity ──
    printf "\n  ${DIM}$(printf '─%.0s' $(seq 1 $(( cols - 4 ))))${RESET}\n"
    printf "  ${BOLD}${WHITE} CURRENT ACTIVITY ${RESET}\n\n"

    local current_task=$(jq -r '.current_task // "N/A"' "$ACTIVITY_FILE" 2>/dev/null)
    local current_title=$(jq -r '.current_task_title // "N/A"' "$ACTIVITY_FILE" 2>/dev/null)
    local status=$(jq -r '.status // "unknown"' "$ACTIVITY_FILE" 2>/dev/null)
    local iteration=$(jq -r '.iteration // 0' "$ACTIVITY_FILE" 2>/dev/null)

    local status_badge=""
    case "$status" in
        "in_progress") status_badge="${BG_YELLOW}${BOLD} IN PROGRESS ${RESET}" ;;
        "completed")   status_badge="${BG_GREEN}${BOLD} COMPLETED ${RESET}" ;;
        "blocked")     status_badge="${BG_RED}${BOLD} BLOCKED ${RESET}" ;;
        *)             status_badge="${BG_GRAY}${BOLD} ${status^^} ${RESET}" ;;
    esac

    printf "  ${BOLD}${CYAN}%-8s${RESET}  ${WHITE}%s${RESET}\n" "$current_task" "$current_title"
    printf "  ${DIM}Status:${RESET}    %b    ${DIM}Iteration:${RESET} ${WHITE}%s${RESET}\n" "$status_badge" "$iteration"

    # ── Completed Tasks ──
    printf "\n  ${DIM}$(printf '─%.0s' $(seq 1 $(( cols - 4 ))))${RESET}\n"
    printf "  ${BOLD}${WHITE} COMPLETED TASKS ${RESET}\n\n"

    local completed_ids=$(jq -r '.completed_tasks[]' "$ACTIVITY_FILE" 2>/dev/null)
    if [ -n "$completed_ids" ]; then
        while IFS= read -r task_id; do
            local task_title=$(jq -r ".tasks[] | select(.id == \"$task_id\") | .title" "$MVP_FILE" 2>/dev/null)
            printf "  ${GREEN}  ✓${RESET}  ${DIM}%-8s${RESET}  %s\n" "$task_id" "$task_title"
        done <<< "$completed_ids"
    else
        printf "  ${DIM}  No tasks completed yet${RESET}\n"
    fi

    # ── Upcoming Tasks (next 5 not passed) ──
    printf "\n  ${DIM}$(printf '─%.0s' $(seq 1 $(( cols - 4 ))))${RESET}\n"
    printf "  ${BOLD}${WHITE} UPCOMING TASKS ${RESET}\n\n"

    local upcoming=$(jq -r '[.tasks[] | select(.passes == false)] | .[0:5] | .[] | "\(.id)|\(.title)|\(.priority)"' "$MVP_FILE" 2>/dev/null)
    if [ -n "$upcoming" ]; then
        while IFS='|' read -r uid utitle uprio; do
            local prio_badge=""
            case "$uprio" in
                "critical") prio_badge="${RED}●${RESET}" ;;
                "high")     prio_badge="${YELLOW}●${RESET}" ;;
                "medium")   prio_badge="${BLUE}●${RESET}" ;;
                *)          prio_badge="${DIM}●${RESET}" ;;
            esac

            local marker="${DIM}  ○${RESET}"
            if [ "$uid" = "$current_task" ]; then
                marker="${YELLOW}  ▶${RESET}"
            fi

            printf "  %b  ${DIM}%-8s${RESET}  %b %s\n" "$marker" "$uid" "$prio_badge" "$utitle"
        done <<< "$upcoming"
    fi

    # ── Recent Log ──
    printf "\n  ${DIM}$(printf '─%.0s' $(seq 1 $(( cols - 4 ))))${RESET}\n"
    printf "  ${BOLD}${WHITE} RECENT LOG ${RESET}\n\n"

    local log_count=$(jq '.log | length' "$ACTIVITY_FILE" 2>/dev/null)
    local show_count=5
    if [ "$log_count" -lt "$show_count" ]; then show_count=$log_count; fi
    local start_idx=$(( log_count - show_count ))

    for ((i=start_idx; i<log_count; i++)); do
        local ts=$(jq -r ".log[$i].timestamp" "$ACTIVITY_FILE" 2>/dev/null)
        local action=$(jq -r ".log[$i].action" "$ACTIVITY_FILE" 2>/dev/null)
        local short_ts="${ts:11:5}"
        printf "  ${DIM}%s${RESET}  %s\n" "$short_ts" "$action"
    done

    # ── Footer ──
    printf "\n  ${DIM}$(printf '─%.0s' $(seq 1 $(( cols - 4 ))))${RESET}\n"
    local now=$(date '+%H:%M:%S')
    printf "  ${DIM}Last updated: %s  |  Refreshing every %ds  |  Ctrl+C to exit${RESET}\n\n" "$now" "$REFRESH"
}

# ── Main ──
check_jq

trap 'printf "\n  ${CYAN}Dashboard stopped.${RESET}\n"; exit 0' INT

while true; do
    render
    sleep "$REFRESH"
done
