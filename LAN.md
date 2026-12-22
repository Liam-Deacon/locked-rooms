# Play together over the same Wi-Fi

GitHub Pages is the public solo or shared-screen game. It cannot host a live LAN session. To play on separate devices, have one trusted computer host a temporary session:

1. Clone this repository, and install Node.js 22 or newer.
2. Run `npm ci`, then `npm run build`.
3. Run `npm run lan`. The terminal displays a local address and an eight-character invite code. Leave it open.
4. On each device, join the same private Wi-Fi, open the address with the other computer’s IP (not `localhost`), start the **same scenario**, choose **Play together**, and enter the code. The host can play in a browser too.
5. Stop the host with Ctrl+C once you’re done.

A session shares puzzle progress and the evidence you collect, not which clue each player is currently reading. Solo saves are kept separate. The LAN session is held in memory and expires when you stop the host. To start all scenarios fresh, restart the host; the old code stops working.

This is for a trusted home network only. It uses local HTTP, not encrypted Internet multiplayer. Do not port-forward it, deploy it publicly or use it on a public network. If devices cannot connect, check they’re on the same network and that the host computer’s firewall permits Node.js on that private network. Some guest Wi-Fi networks intentionally block peer-to-peer connections.

The host binds one private IPv4 address (preferring the Wi-Fi interface), not every network interface. If it chooses the wrong interface, start it with `LAN_HOST=192.168.x.x npm run lan` using the actual private address for your Wi-Fi connection.
