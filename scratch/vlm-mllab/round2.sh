#!/usr/bin/env bash
set -u
PROMPT='QA check (round 2) of two ML Laboratory pages previously flagged: (A) a hierarchical-clustering demo whose dendrogram leaf labels collided; (B) a training-epochs demo whose loss chart looked empty at epoch 1. For EACH image: (1) Are the dendrogram bottom leaf labels now readable, non-overlapping (or legibly strided)? (2) Is the loss chart showing a visible marker/point even at epoch 1, or a rising line at later epochs? (3) Any remaining clipped/overlapping/broken regions? (4) Polish 1-10.'
z-ai vision -p "$PROMPT" --image scratch/mllab-hac.png --image scratch/mllab-epochs.png -o scratch/vlm-mllab/round2.json 2>&1 | tail -1
