---
title: Installation
sidebar_label: Installation
---

Install the workflow runner:

```bash
composer require php-arazzo/arazzo-runner
```

The runner needs at least one protocol package to execute HTTP calls:

```bash
composer require php-arazzo/arazzo-protocol-http
# or
composer require php-arazzo/arazzo-protocol-rpc
# or
composer require php-arazzo/arazzo-protocol-soap
```

Requires PHP 8.1+.
