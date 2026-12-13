# Capacitive Well-Level Sensor

## Overview

A long-term water-level monitoring system built around a coaxial capacitive probe, designed to run unattended in a deep well. Two concentric tubes form a capacitor with the gap between them open to the water. Water has a much higher dielectric permittivity than air, so the probe's capacitance rises as more of it is submerged. The system measures how long the capacitor takes to charge and converts that charge time into an estimated water level, using empty-probe and full-probe calibration measurements as reference points.

## Design and Implementation

![System architecture](system-architecture.png)

### Probe and measurement

An Arduino Pro Mini mounted at the probe measures the capacitor's charge time. Keeping the measurement electronics next to the probe keeps the sensitive analog node short, and only digital readings travel up the cable.

### Communication

Readings are sent over RS-485 to a Teensy 4.1 data logger. RS-485 was chosen over I2C because the differential signaling tolerates the long cable run between the probe and the logging equipment. Allowing for consistant results during deep well deployment.

### Logging

The Teensy timestamps each incoming measurement and writes it to an SD card, building a long-term history of well water levels.