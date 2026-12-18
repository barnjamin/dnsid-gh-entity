# dnsid-gh-entity

The accountable entity publishes its [public keys](docs/.well-known/dnsid-ek.json) and [agent status](docs/status/agent.dnsid-gh.com.json). The [witness workflow](.github/workflows/witness.yml) checks log history and refreshes the agent checkpoint.

## TODO

- [ ] Derive agent status from the verified log. Check the pinned policy and checkpoint history, then replay the agent's stream. On revocation or retirement, update `state` and set `lastTransitionAt` to the event time. Leave status unchanged on key rotation, witness refresh, or verification failure. Until automated, update the status file manually.
