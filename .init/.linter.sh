#!/bin/bash
cd /home/kavia/workspace/code-generation/retro-horror-pixel-adventure-163203-163212/game_frontend
npm run build
EXIT_CODE=$?
if [ $EXIT_CODE -ne 0 ]; then
   exit 1
fi

