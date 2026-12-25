import { useEffect, useState } from "react";
import TreeSelect, {
  getSelectedIDs,
  type TreeNodeProps
} from "@attebyte/react-tree-select";
import "@attebyte/react-tree-select/style.css";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Checkbox,
  FormControlLabel,
  CircularProgress
} from "@mui/material";

type Props = {
  open: boolean;

  connectionId: number;
  databaseName: string;
  cubeName: string;
  dimensionName: string;

  selectedElements: string[];

  onClose: () => void;

  onApply: (
    dimensionName: string,
    selectedElements: string[]
  ) => void;
};

    type DimensionTreeNode = {
      uniqueName: string;
      caption: string;
      selected?: boolean;
      children?: DimensionTreeNode[];
      hasChildren?: boolean;
  };

    function CustomTreeNode(
      props: TreeNodeProps<DimensionTreeNode>
    ) {
      const {
        standardComponentProps,
        treeItemProps,
        expanded,
        onExpandedChange,
        onChange,
        children,
        level,
        disabled
      } = props;

      const node =
        standardComponentProps.node;

      const checked =
        node.selected ?? false;

      const hasChildren =
        (node.children?.length ?? 0) > 0;

      return (
        <div {...treeItemProps}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              paddingLeft: `${level * 20}px`,
              minHeight: "34px",
              background: "white"
            }}
          >
            <input
              type="checkbox"
              checked={checked === true}
              disabled={disabled}
              onChange={() =>
                onChange(
                  node,
                  !checked,
                  { toggle: true }
                )
              }
              style={{
                width: "18px",
                height: "18px",
                margin: 0
              }}
            />

            <span
              style={{
                fontSize: "16px"
              }}
            >
              {node.caption}
            </span>

            {hasChildren && (
              <span
                onClick={(e) => {
                  e.stopPropagation();

                  onExpandedChange?.(
                    !expanded
                  );
                }}
                style={{
                  cursor: "pointer",
                  marginLeft: "2px",
                  fontSize: "13px",
                  userSelect: "none"
                }}
              >
                {expanded ? "▼" : "▶"}
              </span>
            )}
          </div>

          {children && (
            <div role="group">
              {children}
            </div>
          )}
        </div>
      );
    }

    type TreeNodeState = DimensionTreeNode & {
      expanded: boolean;
      loading: boolean;
      children?: TreeNodeState[];
    };

export default function DimensionElementsDialog({
  open,
  connectionId,
  databaseName,
  cubeName,
  dimensionName,
  selectedElements,
  onClose,
  onApply
}: Props) {

    const [tree, setTree] =
      useState<TreeNodeState[]>([]);

    const [treeData, setTreeData] =
      useState<DimensionTreeNode[]>([]);
      
    const [selected, setSelected] =
      useState<string[]>([]);


  const [loading, setLoading] =
    useState(false);

  useEffect(() => {

    if (!open) {
      return;
    }

    setSelected(selectedElements);

    function applySelection(
      nodes: DimensionTreeNode[],
      selectedElements: string[]
    ): DimensionTreeNode[] {

      return nodes.map(node => ({
        ...node,

        selected:
          selectedElements.includes(
            node.uniqueName
          ),

        children: node.children
          ? applySelection(
              node.children,
              selectedElements
            )
          : undefined
      }));
    }
    async function loadElements() {

      setLoading(true);

      try {
        const response = await fetch(
          `http://localhost:7050/palooca/` +
          `${connectionId}/database/${encodeURIComponent(databaseName)}` +
          `/cube/${encodeURIComponent(cubeName)}` +
          `/dimension/${encodeURIComponent(dimensionName)}/tree`
        );

        if (!response.ok) {
          throw new Error(
            `HTTP ${response.status}`
          );
        }

        const data: DimensionTreeNode[] =
          await response.json();

        setTreeData(
          applySelection(
            data,
            selectedElements
          )
        );

        setSelected(selectedElements);

      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }

    loadElements();

  }, [
    open,
    connectionId,
    databaseName,
    cubeName,
    dimensionName,
    selectedElements
  ]);

  function toggleElement(
    element: string
  ) {

    setSelected((old) => {

      if (old.includes(element)) {
        return old.filter(
          (e) => e !== element
        );
      }

      return [
        ...old,
        element
      ];
    });
  }
    async function loadChildren(
      node: TreeNodeState
    ): Promise<TreeNodeState[]> {

      const response = await fetch(
        `http://localhost:7050/palooca/` +
        `${connectionId}/database/${encodeURIComponent(databaseName)}` +
        `/cube/${encodeURIComponent(cubeName)}` +
        `/member/${encodeURIComponent(node.uniqueName)}/children`
      );

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}`
        );
      }

      const data: DimensionTreeNode[] =
        await response.json();

      return data.map(child => ({
        ...child,
        expanded: false,
        loading: false
      }));
    }

    function updateNode(
      nodes: TreeNodeState[],
      uniqueName: string,
      update: (node: TreeNodeState) => TreeNodeState
    ): TreeNodeState[] {

      return nodes.map(node => {

        if (node.uniqueName === uniqueName) {
          return update(node);
        }

        if (node.children) {
          return {
            ...node,
            children: updateNode(
              node.children,
              uniqueName,
              update
            )
          };
        }

        return node;
      });
    }

    async function toggleExpand(
      node: TreeNodeState
    ) {

      // Уже открыт — просто закрываем.
      if (node.expanded) {

        setTree(old =>
          updateNode(
            old,
            node.uniqueName,
            current => ({
              ...current,
              expanded: false
            })
          )
        );

        return;
      }

      // Children уже когда-то загружали.
      // Повторно backend не вызываем.
      if (node.children) {

        setTree(old =>
          updateNode(
            old,
            node.uniqueName,
            current => ({
              ...current,
              expanded: true
            })
          )
        );

        return;
      }

      // Первый expand.
      setTree(old =>
        updateNode(
          old,
          node.uniqueName,
          current => ({
            ...current,
            loading: true
          })
        )
      );

      try {

        const children =
          await loadChildren(node);

        setTree(old =>
          updateNode(
            old,
            node.uniqueName,
            current => ({
              ...current,
              children,
              loading: false,
              expanded: true
            })
          )
        );

      } catch (e) {

        console.error(
          "Cannot load children",
          node.uniqueName,
          e
        );

        setTree(old =>
          updateNode(
            old,
            node.uniqueName,
            current => ({
              ...current,
              loading: false
            })
          )
        );
      }
    }

  function TreeNode({
    node,
    level
  }: {
    node: TreeNodeState;
    level: number;
  }) {
    return (
      <div>
        <div
          style={{
            paddingLeft: level * 20
          }}
        >

        {node.hasChildren && (
          <button
            onClick={() => toggleExpand(node)}
            disabled={node.loading}
          >
            {node.loading
              ? "..."
              : node.expanded
                ? "−"
                : "+"}
          </button>
        )}

            <Checkbox
              checked={selected.includes(node.uniqueName)}
              onChange={() =>
                toggleElement(node.uniqueName)
              }
            />

          {node.caption}
        </div>

        {node.expanded &&
          node.children?.map(child => (
            <TreeNode
              key={child.uniqueName}
              node={child}
              level={level + 1}
            />
          ))}
      </div>
    );
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>
        Select of {dimensionName}
      </DialogTitle>

        <DialogContent>

          {loading && (
            <CircularProgress size={24} />
          )}

          {!loading && (
            <TreeSelect<DimensionTreeNode>
              data={treeData}
              uniqueIDProperty="uniqueName"
              labelProperty="caption"
              childrenProperty="children"
              valueProperty="selected"
              chainedSelect={false}
              CustomNodeComponent={CustomTreeNode}
              onChange={(newTree) => {
                const tree = newTree as DimensionTreeNode[];

                setTreeData(tree);

                const ids = getSelectedIDs(tree, {
                  uniqueIDProperty: "uniqueName",
                  childrenProperty: "children",
                  valueProperty: "selected",
                  mode: "all"
                }) as string[];

                setSelected(ids);
              }}
              aria-label={`Select ${dimensionName}`}
            />
          )}

        </DialogContent>

      <DialogActions>

        <Button
          onClick={onClose}
        >
          Cancel
        </Button>

        <Button
          variant="contained"
          onClick={() =>
            onApply(
              dimensionName,
              selected
            )
          }
        >
          Apply
        </Button>

      </DialogActions>
    </Dialog>
  );
}
