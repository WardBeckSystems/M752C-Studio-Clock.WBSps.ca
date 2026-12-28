# MIDI 2.0 profile: Studio-Clock.WBSps.ca

Draft, under the development manufacturer identifier 7D. Written by `tools/midi2_profiles.py`; do not edit by hand.

## Profile messages (universal System Exclusive sub-ID 2)

| Sub-ID | Message |
|---|---|
| `20` | Profile Inquiry |
| `21` | Reply to Profile Inquiry |
| `22` | Set Profile On |
| `23` | Set Profile Off |
| `24` | Profile Enabled Report |
| `25` | Profile Disabled Report |

## clocks (bucket CONTROL, 19)

Profile `7D 00 00 13 01`. Resources: ResourceList, DeviceInfo, State, X-Blocks.

Blocks and connections: [BLOCKS.md](../BLOCKS.md).

| Parameter | Kind |
|---|---|
| none published | |

## ltc (bucket TIMING, 13)

Profile `7D 00 00 0D 01`. Resources: ResourceList, DeviceInfo, State.

| Parameter | Kind |
|---|---|
| `ltc/N/computer/active` | bool |
| `ltc/N/offset/active` | bool |
| `ltc/N/tai/active` | bool |
| `ltc/N/utc/active` | bool |
| `ltc/29df/computer/active` | bool |
| `ltc/29df/offset/active` | bool |
| `ltc/29df/utc/active` | bool |
| `ltc/59df/computer/active` | bool |
| `ltc/59df/offset/active` | bool |
| `ltc/59df/utc/active` | bool |
| `ltc/subcarrier/level` | number |
| `ltc/subcarrier/on` | bool |
