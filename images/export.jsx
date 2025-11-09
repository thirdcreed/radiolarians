// Photoshop Script to Trim and Export Visible Layers as PNG
// Save this as a .jsx file and run it from Photoshop (File > Scripts > Browse)

// Main function
function exportVisibleLayersAsPNG() {
    // Save current preferences
    var startDisplayDialogs = app.displayDialogs;
    var startRulerUnits = preferences.rulerUnits;
    
    try {
        // Set Photoshop to use pixels and don't show dialogs
        preferences.rulerUnits = Units.PIXELS;
        app.displayDialogs = DialogModes.NO;
        
        // Get active document
        var doc = app.activeDocument;
        var docName = doc.name.replace(/\.[^\.]+$/, ''); // Remove extension
        var layers = doc.layers;
        var folder = Folder.selectDialog("Select a folder to save the PNG files");
        
        if (folder) {
            // Create a subfolder with the document name
            var exportFolder = new Folder(folder.fsName + "/" + docName + "_exports");
            if (!exportFolder.exists) {
                exportFolder.create();
            }
            
            // Process each layer
            for (var i = 0; i < layers.length; i++) {
                var layer = layers[i];
                
                // Skip hidden layers
                if (!layer.visible) continue;
                
                // Duplicate the layer to a new document
                layer.duplicate(doc, ElementPlacement.PLACEATBEGINNING);
                var tempDoc = app.activeDocument;
                
                try {
                    // Trim transparent pixels
                    tempDoc.trim(TrimType.TRANSPARENT, true, true, true, true);
                    
                    // Save as PNG
                    var fileName = exportFolder.fsName + "/" + layer.name + ".png";
                    var pngSaveOptions = new PNGSaveOptions();
                    pngSaveOptions.interlaced = false;
                    
                    tempDoc.saveAs(new File(fileName), pngSaveOptions, true, Extension.LOWERCASE);
                } catch (e) {
                    alert("Error processing layer " + layer.name + ": " + e.message);
                } finally {
                    // Close the temporary document without saving
                    tempDoc.close(SaveOptions.DONOTSAVECHANGES);
                }
            }
            
            alert("Exported " + (i+1) + " visible layers to:\n" + exportFolder.fsName);
        }
    } catch (e) {
        alert("An error occurred: " + e.message);
    } finally {
        // Restore preferences
        preferences.rulerUnits = startRulerUnits;
        app.displayDialogs = startDisplayDialogs;
    }
}

// Run the script
exportVisibleLayersAsPNG();