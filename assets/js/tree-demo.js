/* Bolin Lab — small interactive tree tutorial, no dependencies */
(function (global) {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";

  function makeNode(value, color) {
    return { value: value, color: color || null, left: null, right: null, parent: null };
  }

  function cloneTree(node) {
    if (!node) return null;
    const copy = { value: node.value, color: node.color, left: null, right: null, parent: null };
    copy.left = cloneTree(node.left);
    copy.right = cloneTree(node.right);
    if (copy.left) copy.left.parent = copy;
    if (copy.right) copy.right.parent = copy;
    return copy;
  }

  function height(node) {
    if (!node) return -1;
    return 1 + Math.max(height(node.left), height(node.right));
  }

  function size(node) {
    if (!node) return 0;
    return 1 + size(node.left) + size(node.right);
  }

  function inorder(node, out) {
    out = out || [];
    if (!node) return out;
    inorder(node.left, out);
    out.push(node.value);
    inorder(node.right, out);
    return out;
  }

  function bstInsert(root, value) {
    if (!root) return makeNode(value);
    let node = root;
    while (true) {
      if (value === node.value) return root;
      if (value < node.value) {
        if (node.left) node = node.left;
        else { node.left = makeNode(value); return root; }
      } else {
        if (node.right) node = node.right;
        else { node.right = makeNode(value); return root; }
      }
    }
  }

  function bstBuild(values) {
    let root = null;
    values.forEach(function (value) { root = bstInsert(root, value); });
    return root;
  }

  function bstPath(root, value) {
    const path = [];
    let node = root;
    while (node) {
      path.push(node.value);
      if (value === node.value) return { path: path, found: true };
      node = value < node.value ? node.left : node.right;
    }
    return { path: path, found: false };
  }

  function traverse(root, mode) {
    const out = [];
    if (!root) return out;
    if (mode === "level") {
      const queue = [root];
      while (queue.length) {
        const node = queue.shift();
        out.push(node);
        if (node.left) queue.push(node.left);
        if (node.right) queue.push(node.right);
      }
      return out;
    }
    const walk = function (node) {
      if (!node) return;
      if (mode === "preorder") out.push(node);
      walk(node.left);
      if (mode === "inorder") out.push(node);
      walk(node.right);
      if (mode === "postorder") out.push(node);
    };
    walk(root);
    return out;
  }

  function rotateLeft(root, x) {
    const y = x.right;
    if (!y) return root;
    x.right = y.left;
    if (y.left) y.left.parent = x;
    y.parent = x.parent;
    if (!x.parent) root = y;
    else if (x === x.parent.left) x.parent.left = y;
    else x.parent.right = y;
    y.left = x;
    x.parent = y;
    return root;
  }

  function rotateRight(root, x) {
    const y = x.left;
    if (!y) return root;
    x.left = y.right;
    if (y.right) y.right.parent = x;
    y.parent = x.parent;
    if (!x.parent) root = y;
    else if (x === x.parent.right) x.parent.right = y;
    else x.parent.left = y;
    y.right = x;
    x.parent = y;
    return root;
  }

  function rbStep(root, message, active) {
    return { tree: cloneTree(root), message: message, active: active };
  }

  function rbInsert(root, value) {
    const steps = [];
    const z = makeNode(value, "red");
    let parent = null;
    let node = root;
    while (node) {
      parent = node;
      if (value === node.value) return { root: root, steps: steps, duplicate: true };
      node = value < node.value ? node.left : node.right;
    }
    z.parent = parent;
    if (!parent) {
      root = z;
      z.color = "black";
      steps.push(rbStep(root, "插入 " + value + "，作为根节点，直接染黑", value));
      return { root: root, steps: steps, duplicate: false };
    }
    if (value < parent.value) parent.left = z;
    else parent.right = z;
    steps.push(rbStep(root, "插入 " + value + "，新节点先染红", value));

    let current = z;
    while (current.parent && current.parent.color === "red") {
      let p = current.parent;
      let g = p.parent;
      if (!g) break;
      const uncle = p === g.left ? g.right : g.left;
      if (uncle && uncle.color === "red") {
        p.color = "black";
        uncle.color = "black";
        g.color = "red";
        steps.push(rbStep(root, "叔叔是红：父/叔染黑，祖父染红，问题上移", g.value));
        current = g;
        continue;
      }
      if (p === g.left) {
        if (current === p.right) {
          current = p;
          root = rotateLeft(root, current);
          steps.push(rbStep(root, "内侧：先把父节点左旋，转成外侧", current.value));
        }
        p = current.parent;
        g = p.parent;
        p.color = "black";
        g.color = "red";
        root = rotateRight(root, g);
        steps.push(rbStep(root, "外侧：父染黑，祖父染红，右旋祖父", p.value));
      } else {
        if (current === p.left) {
          current = p;
          root = rotateRight(root, current);
          steps.push(rbStep(root, "内侧：先把父节点右旋，转成外侧", current.value));
        }
        p = current.parent;
        g = p.parent;
        p.color = "black";
        g.color = "red";
        root = rotateLeft(root, g);
        steps.push(rbStep(root, "外侧：父染黑，祖父染红，左旋祖父", p.value));
      }
      break;
    }
    if (root.color !== "black") {
      root.color = "black";
      steps.push(rbStep(root, "根节点染黑", root.value));
    }
    return { root: root, steps: steps, duplicate: false };
  }

  function rbBuild(values) {
    let root = null;
    const steps = [];
    values.forEach(function (value) {
      const result = rbInsert(root, value);
      root = result.root;
      steps.push.apply(steps, result.steps);
    });
    return { root: root, steps: steps };
  }

  function validateRB(root) {
    if (!root) return true;
    if (root.color !== "black") return false;
    const walk = function (node) {
      if (!node) return 1;
      if (node.color === "red") {
        if ((node.left && node.left.color === "red") || (node.right && node.right.color === "red")) {
          throw new Error("red-red at " + node.value);
        }
      }
      const left = walk(node.left);
      const right = walk(node.right);
      if (left !== right) throw new Error("black height differs at " + node.value);
      return left + (node.color === "black" ? 1 : 0);
    };
    try {
      walk(root);
      return true;
    } catch (error) {
      return false;
    }
  }

  function makeSvg(tag, attrs) {
    const element = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (key) {
      element.setAttribute(key, attrs[key]);
    });
    return element;
  }

  function layout(root) {
    const positions = new Map();
    let index = 0;
    let maxDepth = 0;
    const walk = function (node, depth) {
      if (!node) return;
      walk(node.left, depth + 1);
      positions.set(node.value, { x: 42 + index * 64, y: 48 + depth * 86 });
      index++;
      maxDepth = Math.max(maxDepth, depth);
      walk(node.right, depth + 1);
    };
    walk(root, 0);
    return {
      positions: positions,
      width: Math.max(360, 84 + Math.max(index, 1) * 64),
      height: Math.max(180, 70 + (maxDepth + 1) * 86)
    };
  }

  function renderTree(container, root, options) {
    const opts = options || {};
    const active = new Set(opts.active || []);
    const visited = new Set(opts.visited || []);
    const info = layout(root);
    const svg = makeSvg("svg", {
      viewBox: "0 0 " + info.width + " " + info.height,
      role: "img",
      "aria-label": opts.label || "二叉搜索树示意图"
    });
    const edgeLayer = makeSvg("g", { class: "tree-edges" });
    const nodeLayer = makeSvg("g", { class: "tree-nodes" });

    const drawEdges = function (node) {
      if (!node) return;
      [node.left, node.right].forEach(function (child) {
        if (!child) return;
        const from = info.positions.get(node.value);
        const to = info.positions.get(child.value);
        const edge = makeSvg("line", {
          x1: from.x, y1: from.y + 22,
          x2: to.x, y2: to.y - 22,
          class: "tree-edge" + (active.has(node.value) && active.has(child.value) ? " is-active" : "")
        });
        edgeLayer.appendChild(edge);
        drawEdges(child);
      });
    };
    drawEdges(root);

    const drawNodes = function (node) {
      if (!node) return;
      const pos = info.positions.get(node.value);
      const classes = ["tree-node"];
      if (node.color) classes.push(node.color === "red" ? "rb-red" : "rb-black");
      if (active.has(node.value)) classes.push("is-active");
      if (visited.has(node.value)) classes.push("is-visited");
      const group = makeSvg("g", {
        class: classes.join(" "),
        transform: "translate(" + pos.x + " " + pos.y + ")"
      });
      group.appendChild(makeSvg("circle", { r: "22" }));
      const text = makeSvg("text", { x: "0", y: "1" });
      text.textContent = String(node.value);
      group.appendChild(text);
      nodeLayer.appendChild(group);
      drawNodes(node.left);
      drawNodes(node.right);
    };
    drawNodes(root);

    svg.appendChild(edgeLayer);
    svg.appendChild(nodeLayer);
    container.innerHTML = "";
    if (!root) {
      const empty = document.createElement("div");
      empty.className = "tree-empty";
      empty.textContent = opts.emptyText || "空树";
      container.appendChild(empty);
      return;
    }
    container.appendChild(svg);
  }

  function setStatus(container, text) {
    const status = container.querySelector("[data-tree-status]");
    if (status) status.innerHTML = text;
  }

  function setMetrics(container, values) {
    const map = container.querySelectorAll("[data-tree-metric]");
    Array.prototype.forEach.call(map, function (element) {
      const key = element.getAttribute("data-tree-metric");
      if (Object.prototype.hasOwnProperty.call(values, key)) element.textContent = values[key];
    });
  }

  function setPressed(container, action, pressed) {
    const buttons = container.querySelectorAll("[data-tree-action]");
    Array.prototype.forEach.call(buttons, function (button) {
      if (button.getAttribute("data-tree-action") === action) {
        button.setAttribute("aria-pressed", pressed ? "true" : "false");
      }
    });
  }

  function valueOf(input) {
    const value = parseInt(input && input.value, 10);
    if (!Number.isFinite(value) || value < 1 || value > 999) return null;
    return value;
  }

  function initTraversal(container) {
    let root = bstBuild([8, 4, 12, 2, 6, 10, 14]);
    let mode = "preorder";
    let order = traverse(root, mode);
    let index = -1;
    let timer = null;
    const labels = {
      preorder: "前序：根 → 左 → 右",
      inorder: "中序：左 → 根 → 右",
      postorder: "后序：左 → 右 → 根",
      level: "层序：一层一层"
    };

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      setPressed(container, "play", false);
    }

    function render() {
      const active = index >= 0 && index < order.length ? [order[index].value] : [];
      const visited = order.slice(0, Math.max(index, 0)).map(function (node) { return node.value; });
      renderTree(container.querySelector(".tree-canvas"), root, {
        active: active,
        visited: visited,
        label: "二叉树遍历示例"
      });
      if (index < 0) {
        setStatus(container, "<strong>" + labels[mode] + "</strong>。点击“下一步”开始。");
      } else if (index >= order.length) {
        setStatus(container, "<strong>遍历完成：</strong>" + order.map(function (node) { return node.value; }).join(" → "));
      } else {
        const seen = order.slice(0, index + 1).map(function (node) { return node.value; }).join(" → ");
        setStatus(container, "第 " + (index + 1) + " / " + order.length + " 个：<strong>" + order[index].value + "</strong>。已访问：" + seen);
      }
    }

    function setMode(next) {
      stop();
      mode = next;
      order = traverse(root, mode);
      index = -1;
      ["preorder", "inorder", "postorder", "level"].forEach(function (name) {
        setPressed(container, name, name === mode);
      });
      render();
    }

    container.addEventListener("click", function (event) {
      const button = event.target.closest("[data-tree-action]");
      if (!button) return;
      const action = button.getAttribute("data-tree-action");
      if (labels[action]) { setMode(action); return; }
      if (action === "step") {
        stop();
        if (index < order.length) index++;
        render();
      } else if (action === "play") {
        if (timer) { stop(); return; }
        if (index >= order.length) index = -1;
        setPressed(container, "play", true);
        timer = setInterval(function () {
          if (index < order.length) index++;
          render();
          if (index >= order.length) stop();
        }, 700);
      } else if (action === "reset") {
        stop();
        index = -1;
        render();
      }
    });

    setMode("preorder");
  }

  function initBst(container) {
    const input = container.querySelector("[data-tree-input]");
    const initial = [50, 30, 70, 20, 40, 60, 80];
    let root = bstBuild(initial);
    let active = [];
    let comparisons = "—";

    function render() {
      renderTree(container.querySelector(".tree-canvas"), root, {
        active: active,
        label: "二叉搜索树示例"
      });
      setMetrics(container, { height: height(root), size: size(root), comparisons: comparisons });
    }

    function reset(values, message) {
      root = bstBuild(values);
      active = [];
      comparisons = "—";
      render();
      setStatus(container, message);
    }

    container.addEventListener("click", function (event) {
      const button = event.target.closest("[data-tree-action]");
      if (!button) return;
      const action = button.getAttribute("data-tree-action");
      if (action === "insert") {
        const value = valueOf(input);
        if (value === null) { setStatus(container, "请输入 1–999 之间的整数。"); return; }
        const result = bstPath(root, value);
        active = result.path.slice();
        comparisons = result.path.length;
        if (result.found) {
          setStatus(container, "值 <strong>" + value + "</strong> 已存在。比较 " + comparisons + " 次。");
        } else {
          root = bstInsert(root, value);
          active.push(value);
          setStatus(container, "比较 <strong>" + comparisons + "</strong> 次，插入 <strong>" + value + "</strong>。");
        }
        render();
      } else if (action === "search") {
        const value = valueOf(input);
        if (value === null) { setStatus(container, "请输入 1–999 之间的整数。"); return; }
        const result = bstPath(root, value);
        active = result.path;
        comparisons = result.path.length;
        setStatus(container, (result.found ? "找到 <strong>" + value + "</strong>" : "没有找到 <strong>" + value + "</strong>") + "，比较 <strong>" + comparisons + "</strong> 次。");
        render();
      } else if (action === "sorted") {
        reset([10, 20, 30, 40, 50, 60, 70], "顺序插入 10–70：树高从 2 变成 6，查找最坏要比较 7 次。");
      } else if (action === "random") {
        reset(initial, "恢复到一棵比较平衡的示例树。");
      } else if (action === "reset") {
        reset(initial, "已重置为示例树。");
      }
    });

    render();
    setStatus(container, "输入数字后点击“插入”或“查找”，观察比较路径。");
  }

  function initRb(container) {
    const presets = {
      "rb-uncle": {
        values: [20, 10, 30, 40],
        message: "叔叔红：插入 40，父/叔染黑，祖父染红。"
      },
      "rb-outer": {
        values: [10, 20, 30],
        message: "外侧：插入 30，父染黑，祖父染红，左旋祖父。"
      },
      "rb-inner": {
        values: [10, 30, 20],
        message: "内侧：插入 20，先右旋父节点，再左旋祖父。"
      }
    };
    let steps = [];
    let index = 0;
    let root = rbBuild([20, 10, 30]).root;

    function render() {
      const step = steps[index];
      const tree = step ? step.tree : root;
      const active = step && step.active !== undefined ? [step.active] : [];
      renderTree(container.querySelector(".tree-canvas"), tree, {
        active: active,
        label: "红黑树插入修复示例"
      });
      setMetrics(container, { height: height(tree), size: size(tree), steps: steps.length ? (index + 1) + "/" + steps.length : "—" });
      if (step) setStatus(container, "第 " + (index + 1) + " / " + steps.length + " 步：<strong>" + step.message + "</strong>");
    }

    function loadPreset(name) {
      const preset = presets[name];
      if (!preset) return;
      const result = rbBuild(preset.values);
      steps = result.steps;
      index = 0;
      Object.keys(presets).forEach(function (key) { setPressed(container, key, key === name); });
      render();
      setStatus(container, "已载入：第 1 / " + steps.length + " 步，<strong>" + steps[0].message + "</strong>。点击“下一步”继续。");
    }

    container.addEventListener("click", function (event) {
      const button = event.target.closest("[data-tree-action]");
      if (!button) return;
      const action = button.getAttribute("data-tree-action");
      if (presets[action]) { loadPreset(action); return; }
      if (action === "step") {
        if (index < steps.length - 1) index++;
        render();
      } else if (action === "reset") {
        steps = [];
        index = 0;
        root = rbBuild([20, 10, 30]).root;
        Object.keys(presets).forEach(function (key) { setPressed(container, key, false); });
        render();
        setStatus(container, "选择一组预设，观察红黑树如何变色和旋转。");
      }
    });

    render();
    setStatus(container, "选择一组预设，观察红黑树如何变色和旋转。");
  }

  function init() {
    const demos = document.querySelectorAll("[data-demo]");
    Array.prototype.forEach.call(demos, function (container) {
      const kind = container.getAttribute("data-demo");
      if (kind === "traversal") initTraversal(container);
      else if (kind === "bst") initBst(container);
      else if (kind === "rb") initRb(container);
      container.classList.add("is-ready");
    });
  }

  const api = {
    makeNode: makeNode,
    cloneTree: cloneTree,
    height: height,
    size: size,
    inorder: inorder,
    bstInsert: bstInsert,
    bstBuild: bstBuild,
    bstPath: bstPath,
    traverse: traverse,
    rotateLeft: rotateLeft,
    rotateRight: rotateRight,
    rbInsert: rbInsert,
    rbBuild: rbBuild,
    validateRB: validateRB
  };

  if (typeof module === "object" && module.exports) module.exports = api;
  if (global) global.TreeDemo = api;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
