# Motion Graph Lab

An interactive H5 courseware for learning S-T and V-T motion graphs through dynamic visualization, synchronized graph comparison, and inquiry-based practice.

## Overview

Motion Graph Lab is a web-based physics courseware designed for intuitive learning of `S-T` and `V-T` graphs in middle school motion topics. It combines animated motion scenes, progressively rendered graphs, dual-person comparison, graph-intersection exploration, and built-in practice tasks.

The project focuses on helping students understand:

- uniform linear motion
- stopping during motion
- acceleration
- deceleration
- differences between single-person and dual-person graph behavior
- the meaning of `S-T` and `V-T` intersections

## Highlights

- Dynamic motion stage linked to graph playback
- Progressive rendering of `S-T` and `V-T` curves
- Side-by-side comparison of both graph types
- Dual-person scenarios for speed comparison and graph intersections
- Inquiry-based prediction and verification flow
- Built-in practice for segmented motion analysis and graph-choice questions
- Single-file offline package for classroom use

## Project Structure

- [`src`](/D:/yyx2026/ai交互课件/st与vt图/motion-graphs-courseware/src): source code for the interactive courseware
- [`final-package`](/D:/yyx2026/ai交互课件/st与vt图/motion-graphs-courseware/final-package): classroom-ready package
- [`courseware-single-file.html`](/D:/yyx2026/ai交互课件/st与vt图/motion-graphs-courseware/courseware-single-file.html): self-contained offline single-file version
- [`docs/index.html`](/D:/yyx2026/ai交互课件/st与vt图/motion-graphs-courseware/docs/index.html): GitHub Pages entry file

## Local Development

```bash
npm install
npm run dev
```

Build production assets:

```bash
npm run build
```

## Classroom Usage

- Open `final-package/courseware-single-file.html` directly on a classroom computer
- Or use the packaged launcher in `final-package/打开课件.cmd`

## Deployment

This repository includes a static entry file under `docs/index.html`, which can be used with GitHub Pages.
