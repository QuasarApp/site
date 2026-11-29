---
title: Devlog 12: Destructive update - tools, weapons and bombs
date: 2026-03-01
tags: ecliptica
type: devlog
excerpt: Devlog 12 - operational modes for every tool, beams, assault rifles, siege and less-lethal weapons, plus bombs with remote/timed launch, four power classes and PIN-code protection.
---

It has been quite a while since the last update, and every detail has been worked through from start to finish. While there are many technical improvements "under the hood", this devlog focuses on what concerns the combat system.

## Tools and weapons: operational modes

The main innovation is that all types of tools now have **operational modes**. Every tool or weapon in the game can have from one to several work modes, and you can simultaneously manage six types of tools, switching their modes without being distracted by menus.

You can configure your entire set in advance for specific tasks - for example, connect several beams for more convenient and faster terraforming and resource extraction, or choose different types of cannons to change combat tactics on the fly.

### Weapons

- **Terraforming Beams** - not exactly weapons, but getting hit in the eye with one would not be pleasant. Their primary purpose is to modify the landscape during expeditions when you cannot use industrial-scale structures. Beams have 3 operation modes: *Extraction* (the beam drills into the ground and extracts resources from beneath the surface), *Leveling* (the ground is leveled to the player's height; when filling, the necessary resource is deducted from the inventory) and *Lifting* (the beam uses soil from the inventory to build walls from it).
- **Assault Rifles** - the main type of weapon: high damage, extremely fast projectiles and a high rate of fire. Indispensable for complex combat missions or dangerous expeditions.
- **Siege Weapons** - heavy weaponry for tasks requiring maximum destruction, for example clearing dense clusters of hostile creatures.
- **Less-Lethal Weapons** - the most affordable and simplest type of weapon for self-defense in urban environments. Its goal is to give you time to escape from aggressive NPCs or other players, rather than trying to prove something to someone.

> **Important:** all weapon types connect directly to the exoskeleton and consume energy both passively and when activated. You must monitor the charge closely during active use.

## Bombs

Bombs are devices placed to destroy fortifications. Most interestingly, they do not just deal damage - they introduce significant changes to the landscape (in the case of powerful variants), which is extremely useful in mining.

All bombs are divided into two categories:

- **Remote** - with support for remote detonators.
- **Timed** - controlled directly and detonated by a timer.

You can set a PIN code on any bomb so that no one else can reconfigure or disarm it. This does not offer a 100% guarantee: the PIN can be guessed or hacked using a decoder.

### Subtypes by power

- **Small** - simple charges for precision resource extraction.
- **Medium** - a versatile option for destroying fortifications and digging deep quarries.
- **Heavy** - no longer a miner's tool. Such a charge can wipe out an enemy base with a single blast and create a crater that later becomes a lake. The damage is so great that everything in the epicenter is completely destroyed.
- **Nuclear** - for the most well-protected enemies, when you might need to demolish an entire biome. The blast radius is such that you cannot escape the impact zone without fast transport.

The difference in power between classes is approximately 10x - the heaviest ones are 1000x more powerful than the small ones, although even the small ones have a decent radius.

## Other improvements

- Rigging physics update: NPC movements in combat have become more realistic.
- The skeleton now operates through the physics engine.
- Updated tool management interface.
- Added a new type of tool status notification.

![Ecliptica Devlog 12 - Explosive update, weapons, bombs and destruction of the open world](https://www.youtube.com/watch?v=oiubNGnXtqQ)

![Ecliptica biosphere - what the destructive update reshapes](/assets/images/ecliptica_ss5.webp)

Track the build on the [Ecliptica Steam store page](https://store.steampowered.com/app/3723390/Ecliptica/).
