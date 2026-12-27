#!/usr/bin/env python3
"""Builds index.html from the files in src/. Run: python3 build.py"""
from pathlib import Path
root = Path(__file__).resolve().parent
read = lambda n: (root / 'src' / n).read_text()
page = read('shell.html').replace('//@@DATA\n', read('riders.js')).replace('//@@KIT\n', read('models.js')).replace('//@@GAME', read('game.js'))
head = '<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">\n'
(root / 'index.html').write_text(head + page.replace('<meta name="claude:search"', '<meta name="description"'))
