#!/usr/bin/env bash
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
case "${1:-}" in
  business-toolbox)
    cd "$root/web-apps/business-toolbox"
    node --test tests/*.test.mjs
    ;;
  hwaro-samjung)
    cd "$root/web-apps/hwaro-samjung"
    npm run typecheck
    npm run lint
    npm test
    npm run build
    npm run test:browser
    ;;
  Inner-Universe)
    cd "$root/web-apps/Inner-Universe"
    npm run typecheck
    npm run lint
    npm test
    npm run test:rooms
    npm run build
    npm run test:e2e
    ;;
  Frontier)
    cd "$root/web-apps/Frontier"
    npm run typecheck
    npm run lint
    npm test
    npm run build
    npm run test:e2e
    ;;
  EnglishTown)
    cd "$root/web-apps/EnglishTown"
    npm run build
    npm test
    ;;
  My-Universe-Picture)
    cd "$root/web-apps/My-Universe-Picture"
    npm run lint
    npm test
    npm run build
    npm run test:e2e
    npm run build:fullstack
    npm run test:e2e:fullstack
    ;;
  *)
    printf '%s\n' 'Supply one of the six app directory names.' >&2
    exit 2
    ;;
esac
