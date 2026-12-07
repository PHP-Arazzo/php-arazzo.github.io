<!-- Canonical URL: https://php-arazzo.github.io/packages/protocols/soap-reference -->
<!-- Diátaxis mode: reference -->

# SOAP / WSDL Reference

`php-arazzo/arazzo-protocol-soap` adds WSDL normalization, SOAP envelope construction, XPath replacement resolution, XSD response validation, and SOAP fault mapping.

## Package Metadata

| Property | Value |
|---|---|
| Composer package | `php-arazzo/arazzo-protocol-soap` |
| PSR-4 namespace | `Alama\Arazzo\Protocol\Soap\` |
| Protocol plugin class | `Alama\Arazzo\Protocol\Soap\Plugins\Protocol\SoapProtocolExtension` |
| Auto-discovered validation rule | `step.wsdl_step` (`WsdlStepRule`) |
| Supported source type | `SourceType::Wsdl` (`type: wsdl`) |

## Core Components

| Class | Responsibility |
|---|---|
| `SoapProtocolExtension` | Registers `SoapOperationExecutor` and `WsdlSourceNormalizer` with `ProtocolBindings`. |
| `WsdlSourceNormalizer` | Parses WSDL documents via `WsdlDomReader` and `WsdlComponentCollector` into normalized operations. |
| `WsdlOperationResolver` | Resolves SOAP operation bindings, endpoint addresses, and `SOAPAction` headers. |
| `SoapRequestBuilder` | Builds outbound PSR-7 XML requests wrapped in `SoapEnvelope`. |
| `XPathReplacementTargetResolver` | Applies `requestBody.replacements` against XML payloads using XPath targets. |
| `SoapOperationExecutor` | Executes SOAP steps over the shared PSR-18 transport. |
| `XsdResponseValidator` | Validates SOAP XML response payloads against WSDL/XSD schemas. |
| `SoapFaultMapper` | Translates SOAP 1.1 and 1.2 `<Fault>` responses into typed `SoapExecutionException` errors. |

## Exceptions

| Exception | Parent | Trigger |
|---|---|---|
| `InvalidWsdlDocumentException` | `InvalidArgumentException` | Malformed XML or missing required WSDL definitions. |
| `WsdlResolutionException` | `EngineException` | Target SOAP operation or port binding missing in WSDL. |
| `SoapEnvelopeException` | `EngineException` | Invalid SOAP envelope construction or serialization failure. |
| `SoapExecutionException` | `ExecutionException` | SOAP Fault or transport execution error. |
| `UnsupportedSourceVersionException` | `RuntimeException` | Unsupported WSDL document version. |

## Live Execution Output

_Verified live terminal demo: Live execution inspecting SoapProtocolExtension registration, WsdlStepRule, and SoapEnvelope XML generation._

---
Canonical page: https://php-arazzo.github.io/packages/protocols/soap-reference
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
