# Model Context Protocol: Tools Specification

This document details the input/output schemas and description parameters for the 7 tools exposed by the **UI Architect AI** MCP server.

---

## 1. `recommend_design`
*   **Description:** Evaluates a natural language prompt and returns a complete design recommendation stack.
*   **Input Schema:**
    ```json
    {
      "type": "object",
      "properties": {
        "prompt": {
          "type": "string",
          "description": "Design query (e.g. 'Create premium SaaS dashboard')."
        }
      },
      "required": ["prompt"]
    }
    ```
*   **Output Shape:**
    ```json
    {
      "components": [],
      "animations": [],
      "icons": [],
      "typography": [],
      "colors": []
    }
    ```

---

## 2. `find_components`
*   **Description:** Searches component registries and libraries.
*   **Input Schema:**
    ```json
    {
      "type": "object",
      "properties": {
        "query": { "type": "string" }
      },
      "required": ["query"]
    }
    ```

---

## 3. `find_animations`
*   **Description:** Searches animation/motion libraries.
*   **Input Schema:**
    ```json
    {
      "type": "object",
      "properties": {
        "query": { "type": "string" }
      },
      "required": ["query"]
    }
    ```

---

## 4. `find_icons`
*   **Description:** Searches SVG/font icon libraries.
*   **Input Schema:** Same as `find_components`.

---

## 5. `find_typography`
*   **Description:** Searches web fonts/foundries.
*   **Input Schema:** Same as `find_components`.

---

## 6. `find_mobile_ui`
*   **Description:** Searches iOS/Android visual elements.
*   **Input Schema:** Same as `find_components`.

---

## 7. `find_inspiration`
*   **Description:** Searches design showcase galleries.
*   **Input Schema:** Same as `find_components`.
