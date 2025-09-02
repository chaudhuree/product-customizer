"use client"

import type React from "react"

import { useState, useRef, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, Download, RotateCcw, Move, Type, Palette } from "lucide-react"

interface DesignElement {
  id: string
  type: "logo" | "text"
  content: string
  x: number
  y: number
  width: number
  height: number
  rotation: number
  fontSize?: number
  color?: string
  fontFamily?: string // Added font family property
}

type ProductType = "bottle" | "tshirt"

type ProductTemplate = {
  designArea: { x: number; y: number; width: number; height: number }
  images: Record<string, string>
}

const FONT_OPTIONS = [
  { name: "Arial", value: "Arial, sans-serif" },
  { name: "Helvetica", value: "Helvetica, sans-serif" },
  { name: "Times New Roman", value: "Times New Roman, serif" },
  { name: "Georgia", value: "Georgia, serif" },
  { name: "Courier New", value: "Courier New, monospace" },
  { name: "Verdana", value: "Verdana, sans-serif" },
  { name: "Impact", value: "Impact, sans-serif" },
  { name: "Comic Sans MS", value: "Comic Sans MS, cursive" },
  { name: "Trebuchet MS", value: "Trebuchet MS, sans-serif" },
  { name: "Palatino", value: "Palatino, serif" },
]

const PRODUCT_TEMPLATES: Record<ProductType, ProductTemplate> = {
  bottle: {
    designArea: { x: 100, y: 150, width: 100, height: 200 },
    images: {
      "#C22B34": "/red-water-bottle-mockup.png",
      "#FFFFFF": "/white-water-bottle-mockup.png", // Using green as red placeholder
      "#0A402F": "/green-water-bottle-mockup.png",
      "#C5A337": "/yellow-water-bottle-mockup.png",
      "#6F6F6F": "/gray-water-bottle-mockup.png",
    },
  },
  tshirt: {
    designArea: { x: 80, y: 120, width: 140, height: 160 },
    images: {
      "#C22B34": "/red-t-shirt-mockup.png",
      "#FFFFFF": "/white-t-shirt-mockup.png",
      "#0A402F": "/green-t-shirt-mockup.png",
      "#C5A337": "/yellow-t-shirt-mockup.png",
      "#6F6F6F": "/gray-t-shirt-mockup.png",
    },
  },
}

const PRODUCT_COLORS: Record<ProductType, { name: string; value: string }[]> = {
  bottle: [
    { name: "Red", value: "#C22B34" },
    { name: "White", value: "#FFFFFF" },
    { name: "Green", value: "#0A402F" },
    { name: "Yellow", value: "#C5A337" },
    { name: "Gray", value: "#6F6F6F" },
  ],
  tshirt: [
    { name: "Red", value: "#C22B34" },
    { name: "White", value: "#FFFFFF" },
    { name: "Green", value: "#0A402F" },
    { name: "Yellow", value: "#C5A337" },
    { name: "Gray", value: "#6F6F6F" },
  ],
  
}

export default function ProductCustomizer() {
  const [selectedProduct, setSelectedProduct] = useState<ProductType>("bottle")
  const [selectedColor, setSelectedColor] = useState(PRODUCT_COLORS.bottle[0].value)
  const [designElements, setDesignElements] = useState<DesignElement[]>([])
  const [selectedElement, setSelectedElement] = useState<string | null>(null)
  const [textInput, setTextInput] = useState("")
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const currentTemplate = PRODUCT_TEMPLATES[selectedProduct]
  const currentImage = currentTemplate.images[selectedColor] || Object.values(currentTemplate.images)[0]

  const addTextElement = useCallback(() => {
    if (!textInput.trim()) return

    const newElement: DesignElement = {
      id: Date.now().toString(),
      type: "text",
      content: textInput,
      x: currentTemplate.designArea.x + currentTemplate.designArea.width / 2 - 50,
      y: currentTemplate.designArea.y + currentTemplate.designArea.height / 2,
      width: 100,
      height: 30,
      rotation: 0,
      fontSize: 16,
      color: "#000000",
      fontFamily: "Arial, sans-serif", // Added default font family
    }

    setDesignElements((prev) => [...prev, newElement])
    setTextInput("")
    setSelectedElement(newElement.id)
  }, [textInput, currentTemplate])

  const handleFileUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      if (!file) return

      const reader = new FileReader()
      reader.onload = (e) => {
        const newElement: DesignElement = {
          id: Date.now().toString(),
          type: "logo",
          content: e.target?.result as string,
          x: currentTemplate.designArea.x + currentTemplate.designArea.width / 2 - 40,
          y: currentTemplate.designArea.y + currentTemplate.designArea.height / 2 - 40,
          width: 80,
          height: 80,
          rotation: 0,
        }

        setDesignElements((prev) => [...prev, newElement])
        setSelectedElement(newElement.id)
      }
      reader.readAsDataURL(file)
    },
    [currentTemplate],
  )

  const updateElement = useCallback((id: string, updates: Partial<DesignElement>) => {
    setDesignElements((prev) => prev.map((el) => (el.id === id ? { ...el, ...updates } : el)))
  }, [])

  const deleteElement = useCallback((id: string) => {
    setDesignElements((prev) => prev.filter((el) => el.id !== id))
    setSelectedElement(null)
  }, [])

  const downloadDesign = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const link = document.createElement("a")
    link.download = `custom-${selectedProduct}-design.png`
    link.href = canvas.toDataURL()
    link.click()
  }, [selectedProduct])

  const resetDesign = useCallback(() => {
    setDesignElements([])
    setSelectedElement(null)
  }, [])

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current?.getBoundingClientRect()
      if (!rect) return

      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      // Check if click is on an element
      const clickedElement = designElements.find(
        (el) => x >= el.x && x <= el.x + el.width && y >= el.y && y <= el.y + el.height,
      )

      if (clickedElement) {
        setSelectedElement(clickedElement.id)
        setIsDragging(true)
        setDragOffset({
          x: x - clickedElement.x,
          y: y - clickedElement.y,
        })
      } else {
        setSelectedElement(null)
      }
    },
    [designElements],
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isDragging || !selectedElement) return

      const rect = canvasRef.current?.getBoundingClientRect()
      if (!rect) return

      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      updateElement(selectedElement, {
        x: x - dragOffset.x,
        y: y - dragOffset.y,
      })
    },
    [isDragging, selectedElement, dragOffset, updateElement],
  )

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  // Canvas rendering
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw product background
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

      // Draw design elements
      designElements.forEach((element) => {
        ctx.save()
        ctx.translate(element.x + element.width / 2, element.y + element.height / 2)
        ctx.rotate((element.rotation * Math.PI) / 180)

        if (element.type === "text") {
          ctx.font = `${element.fontSize || 16}px ${element.fontFamily || "Arial, sans-serif"}`
          ctx.fillStyle = element.color || "#000000"
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"
          ctx.fillText(element.content, 0, 0)

          // Draw selection border for text elements
          if (selectedElement === element.id) {
            ctx.strokeStyle = "#0891b2"
            ctx.lineWidth = 2
            ctx.setLineDash([5, 5])
            ctx.strokeRect(-element.width / 2, -element.height / 2, element.width, element.height)
          }
        } else if (element.type === "logo") {
          const logoImg = new Image()
          logoImg.crossOrigin = "anonymous"
          logoImg.src = element.content

          // Draw logo immediately if already loaded, otherwise wait for load
          if (logoImg.complete) {
            ctx.drawImage(logoImg, -element.width / 2, -element.height / 2, element.width, element.height)

            // Draw selection border for logo elements
            if (selectedElement === element.id) {
              ctx.strokeStyle = "#0891b2"
              ctx.lineWidth = 2
              ctx.setLineDash([5, 5])
              ctx.strokeRect(-element.width / 2, -element.height / 2, element.width, element.height)
            }
          } else {
            logoImg.onload = () => {
              // Redraw the entire canvas when logo loads
              ctx.save()
              ctx.translate(element.x + element.width / 2, element.y + element.height / 2)
              ctx.rotate((element.rotation * Math.PI) / 180)
              ctx.drawImage(logoImg, -element.width / 2, -element.height / 2, element.width, element.height)

              // Draw selection border for logo elements
              if (selectedElement === element.id) {
                ctx.strokeStyle = "#0891b2"
                ctx.lineWidth = 2
                ctx.setLineDash([5, 5])
                ctx.strokeRect(-element.width / 2, -element.height / 2, element.width, element.height)
              }
              ctx.restore()
            }
          }
        }

        ctx.restore()
      })
    }
    img.src = currentImage
  }, [designElements, selectedElement, currentImage])

  const selectedElementData = designElements.find((el) => el.id === selectedElement)

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2">{"Customize Your Branded Products"}</h1>
        <p className="text-muted-foreground text-lg">{"Create personalized merchandise with your logo and text"}</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Product Preview */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Product Preview
              </CardTitle>
              <Button onClick={downloadDesign} className="bg-primary hover:bg-primary/90">
                <Download className="h-4 w-4 mr-2" />
                Download Design
              </Button>
            </CardHeader>
            <CardContent>
              <div className="relative bg-card rounded-lg p-8 flex justify-center">
                <canvas
                  ref={canvasRef}
                  width={300}
                  height={400}
                  className="border border-border rounded-lg shadow-lg cursor-crosshair"
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                />
              </div>
            </CardContent>
          </Card>

          {/* Edit Selected Element moved below preview */}
          {selectedElementData && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Move className="h-4 w-4" />
                  Edit Selected Element
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>X Position</Label>
                    <Slider
                      value={[selectedElementData.x]}
                      onValueChange={([value]) => updateElement(selectedElement!, { x: value })}
                      max={300}
                      step={1}
                    />
                  </div>
                  <div>
                    <Label>Y Position</Label>
                    <Slider
                      value={[selectedElementData.y]}
                      onValueChange={([value]) => updateElement(selectedElement!, { y: value })}
                      max={400}
                      step={1}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Width</Label>
                    <Slider
                      value={[selectedElementData.width]}
                      onValueChange={([value]) => updateElement(selectedElement!, { width: value })}
                      min={20}
                      max={200}
                      step={1}
                    />
                  </div>
                  <div>
                    <Label>Height</Label>
                    <Slider
                      value={[selectedElementData.height]}
                      onValueChange={([value]) => updateElement(selectedElement!, { height: value })}
                      min={20}
                      max={200}
                      step={1}
                    />
                  </div>
                </div>

                <div>
                  <Label>Rotation</Label>
                  <Slider
                    value={[selectedElementData.rotation]}
                    onValueChange={([value]) => updateElement(selectedElement!, { rotation: value })}
                    min={-180}
                    max={180}
                    step={1}
                  />
                </div>

                {selectedElementData.type === "text" && (
                  <>
                    <div>
                      <Label>Font Family</Label>
                      <Select
                        value={selectedElementData.fontFamily || "Arial, sans-serif"}
                        onValueChange={(value) => updateElement(selectedElement!, { fontFamily: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {FONT_OPTIONS.map((font) => (
                            <SelectItem key={font.value} value={font.value}>
                              <span style={{ fontFamily: font.value }}>{font.name}</span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Font Size</Label>
                      <Slider
                        value={[selectedElementData.fontSize || 16]}
                        onValueChange={([value]) => updateElement(selectedElement!, { fontSize: value })}
                        min={8}
                        max={48}
                        step={1}
                      />
                    </div>
                    <div>
                      <Label htmlFor="text-color">Text Color</Label>
                      <Input
                        id="text-color"
                        type="color"
                        value={selectedElementData.color || "#000000"}
                        onChange={(e) => updateElement(selectedElement!, { color: e.target.value })}
                      />
                    </div>
                  </>
                )}

                <Button onClick={() => deleteElement(selectedElement!)} variant="destructive" className="w-full">
                  Delete Element
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Customization Panel */}
        <div className="space-y-6">
          {/* Product Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Product Type</CardTitle>
            </CardHeader>
            <CardContent>
              <Select
                value={selectedProduct}
                onValueChange={(value: ProductType) => {
                  setSelectedProduct(value)
                  const availableColors = PRODUCT_COLORS[value]
                  const firstWithImage = availableColors.find((c) =>
                    Boolean(PRODUCT_TEMPLATES[value].images[c.value]),
                  )
                  setSelectedColor(firstWithImage ? firstWithImage.value : availableColors[0].value)
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(PRODUCT_TEMPLATES).map((key) => (
                    <SelectItem key={key} value={key}>
                      {key.charAt(0).toUpperCase() + key.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Product Color</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3 flex-wrap">
                {PRODUCT_COLORS[selectedProduct].map((color) => (
                  <button
                    key={color.value}
                    className={`w-12 h-12 rounded-full border-4 transition-all ${
                      selectedColor === color.value
                        ? "border-primary scale-110"
                        : "border-border hover:border-primary/50"
                    }`}
                    style={{ backgroundColor: color.value }}
                    onClick={() => setSelectedColor(color.value)}
                    title={color.name}
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Logo Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Upload Logo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              <Button onClick={() => fileInputRef.current?.click()} variant="outline" className="w-full">
                <Upload className="h-4 w-4 mr-2" />
                Choose Image
              </Button>
              <p className="text-sm text-muted-foreground mt-2">
                Tip: Click and drag logos on the canvas to reposition them
              </p>
            </CardContent>
          </Card>

          {/* Add Text */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Type className="h-4 w-4" />
                Add Text
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col gap-3">
                <Label htmlFor="text-input">Text Content</Label>
                <Input
                  id="text-input"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Enter your text..."
                />
              </div>
              <Button onClick={addTextElement} className="w-full">
                Add Text
              </Button>
            </CardContent>
          </Card>

          {/* Element Controls moved to the left below preview */}

          {/* Reset Button */}
          <Button onClick={resetDesign} variant="outline" className="w-full bg-transparent">
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset Design
          </Button>
        </div>
      </div>
    </div>
  )
}
