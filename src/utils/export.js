/**
 * Utilitaires pour l'export et l'import des données
 */

// Export vers JSON
export const exportToJSON = (data, filename = 'export') => {
  try {
    const jsonString = JSON.stringify(data, null, 2)
    const blob = new Blob([jsonString], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    
    const link = document.createElement('a')
    link.href = url
    link.download = `${filename}-${new Date().toISOString().split('T')[0]}.json`
    
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    URL.revokeObjectURL(url)
    
    return true
  } catch (error) {
    console.error('Erreur lors de l\'export JSON:', error)
    throw error
  }
}

// Import depuis JSON
export const importFromJSON = (file) => {
  return new Promise((resolve, reject) => {
    try {
      const reader = new FileReader()
      
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result)
          resolve(data)
        } catch (parseError) {
          reject(new Error('Format de fichier JSON invalide'))
        }
      }
      
      reader.onerror = () => {
        reject(new Error('Erreur lors de la lecture du fichier'))
      }
      
      reader.readAsText(file)
    } catch (error) {
      reject(error)
    }
  })
}

// Export vers CSV
export const exportToCSV = (phases, filename = 'export') => {
  try {
    let csvContent = 'Phase,Tâche,Description,Statut,Priorité,Durée estimée,Assigné,Date d\'échéance\n'
    
    phases.forEach((phase, phaseIndex) => {
      if (phase.cards.length === 0) {
        // Phase sans tâches
        csvContent += `"${phase.title}","","","","","","",""\n`
      } else {
        phase.cards.forEach((card, cardIndex) => {
          const row = [
            phase.title,
            card.title,
            card.description || '',
            card.status || '',
            card.priority || '',
            card.estimatedDays || '',
            card.assignee || '',
            card.dueDate || ''
          ].map(field => `"${field.replace(/"/g, '""')}"`)
          
          csvContent += row.join(',') + '\n'
        })
      }
    })
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    
    const link = document.createElement('a')
    link.href = url
    link.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`
    
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    URL.revokeObjectURL(url)
    
    return true
  } catch (error) {
    console.error('Erreur lors de l\'export CSV:', error)
    throw error
  }
}

// Export vers PDF (basique avec jsPDF)
export const exportToPDF = async (phases, filename = 'export') => {
  try {
    // Vérifier si jsPDF est disponible
    if (typeof window.jsPDF === 'undefined') {
      throw new Error('jsPDF n\'est pas disponible. Veuillez l\'installer pour l\'export PDF.')
    }
    
    const { jsPDF } = window.jsPDF
    const doc = new jsPDF()
    
    let yPosition = 20
    const pageHeight = doc.internal.pageSize.height
    const margin = 20
    const lineHeight = 7
    
    // Titre
    doc.setFontSize(18)
    doc.text('Rapport des processus', margin, yPosition)
    yPosition += lineHeight * 2
    
    phases.forEach((phase, phaseIndex) => {
      // Vérifier si on doit passer à une nouvelle page
      if (yPosition > pageHeight - 40) {
        doc.addPage()
        yPosition = 20
      }
      
      // Titre de la phase
      doc.setFontSize(14)
      doc.setFont(undefined, 'bold')
      doc.text(`${phaseIndex + 1}. ${phase.title}`, margin, yPosition)
      yPosition += lineHeight
      
      // Description de la phase
      if (phase.description) {
        doc.setFontSize(10)
        doc.setFont(undefined, 'normal')
        doc.text(phase.description, margin + 10, yPosition)
        yPosition += lineHeight
      }
      
      // Tâches de la phase
      if (phase.cards.length > 0) {
        phase.cards.forEach((card, cardIndex) => {
          // Vérifier si on doit passer à une nouvelle page
          if (yPosition > pageHeight - 30) {
            doc.addPage()
            yPosition = 20
          }
          
          doc.setFontSize(10)
          doc.setFont(undefined, 'bold')
          doc.text(`  • ${card.title}`, margin + 10, yPosition)
          yPosition += lineHeight
          
          doc.setFont(undefined, 'normal')
          if (card.description) {
            doc.text(`    Description: ${card.description}`, margin + 20, yPosition)
            yPosition += lineHeight
          }
          
          const details = [
            `Statut: ${card.status || 'Non défini'}`,
            `Priorité: ${card.priority || 'Non définie'}`,
            `Durée: ${card.estimatedDays || 0} jour(s)`,
            card.assignee ? `Assigné à: ${card.assignee}` : null,
            card.dueDate ? `Échéance: ${new Date(card.dueDate).toLocaleDateString('fr-FR')}` : null
          ].filter(Boolean)
          
          details.forEach(detail => {
            if (yPosition > pageHeight - 20) {
              doc.addPage()
              yPosition = 20
            }
            doc.text(`    ${detail}`, margin + 20, yPosition)
            yPosition += lineHeight
          })
          
          yPosition += lineHeight * 0.5
        })
      } else {
        doc.setFontSize(10)
        doc.setFont(undefined, 'italic')
        doc.text('  Aucune tâche dans cette phase', margin + 10, yPosition)
        yPosition += lineHeight
      }
      
      yPosition += lineHeight
    })
    
    // Sauvegarder le PDF
    doc.save(`${filename}-${new Date().toISOString().split('T')[0]}.pdf`)
    
    return true
  } catch (error) {
    console.error('Erreur lors de l\'export PDF:', error)
    throw error
  }
}

// Export vers Markdown
export const exportToMarkdown = (phases, filename = 'export') => {
  try {
    let markdownContent = `# Rapport des processus\n\n`
    markdownContent += `*Généré le ${new Date().toLocaleDateString('fr-FR')}*\n\n`
    
    phases.forEach((phase, phaseIndex) => {
      markdownContent += `## ${phaseIndex + 1}. ${phase.title}\n\n`
      
      if (phase.description) {
        markdownContent += `${phase.description}\n\n`
      }
      
      if (phase.cards.length > 0) {
        markdownContent += `### Tâches\n\n`
        
        phase.cards.forEach((card, cardIndex) => {
          markdownContent += `#### ${cardIndex + 1}. ${card.title}\n\n`
          
          if (card.description) {
            markdownContent += `${card.description}\n\n`
          }
          
          markdownContent += `- **Statut:** ${card.status || 'Non défini'}\n`
          markdownContent += `- **Priorité:** ${card.priority || 'Non définie'}\n`
          markdownContent += `- **Durée estimée:** ${card.estimatedDays || 0} jour(s)\n`
          
          if (card.assignee) {
            markdownContent += `- **Assigné à:** ${card.assignee}\n`
          }
          
          if (card.dueDate) {
            markdownContent += `- **Date d'échéance:** ${new Date(card.dueDate).toLocaleDateString('fr-FR')}\n`
          }
          
          markdownContent += `\n`
        })
      } else {
        markdownContent += `*Aucune tâche dans cette phase*\n\n`
      }
      
      markdownContent += `---\n\n`
    })
    
    // Statistiques
    const totalCards = phases.reduce((total, phase) => total + phase.cards.length, 0)
    const totalDuration = phases.reduce((total, phase) => {
      return total + phase.cards.reduce((sum, card) => sum + (card.estimatedDays || 0), 0)
    }, 0)
    
    markdownContent += `## Résumé\n\n`
    markdownContent += `- **Nombre total de phases:** ${phases.length}\n`
    markdownContent += `- **Nombre total de tâches:** ${totalCards}\n`
    markdownContent += `- **Durée totale estimée:** ${totalDuration} jour(s)\n`
    
    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    
    const link = document.createElement('a')
    link.href = url
    link.download = `${filename}-${new Date().toISOString().split('T')[0]}.md`
    
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    URL.revokeObjectURL(url)
    
    return true
  } catch (error) {
    console.error('Erreur lors de l\'export Markdown:', error)
    throw error
  }
}

// Validation des données importées
export const validateImportedData = (data) => {
  const errors = []
  
  if (!Array.isArray(data)) {
    errors.push('Les données doivent être un tableau')
    return { isValid: false, errors }
  }
  
  data.forEach((phase, phaseIndex) => {
    if (!phase.id || !phase.title) {
      errors.push(`Phase ${phaseIndex + 1}: ID et titre requis`)
    }
    
    if (phase.cards && Array.isArray(phase.cards)) {
      phase.cards.forEach((card, cardIndex) => {
        if (!card.id || !card.title) {
          errors.push(`Phase ${phaseIndex + 1}, Tâche ${cardIndex + 1}: ID et titre requis`)
        }
      })
    }
  })
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

// Nettoyage des données avant export
export const cleanDataForExport = (data) => {
  return data.map(phase => ({
    id: phase.id,
    title: phase.title,
    description: phase.description || '',
    cards: (phase.cards || []).map(card => ({
      id: card.id,
      title: card.title,
      description: card.description || '',
      status: card.status || 'pending',
      priority: card.priority || 'medium',
      estimatedDays: card.estimatedDays || 0,
      assignee: card.assignee || '',
      dueDate: card.dueDate || null
    })),
    createdAt: phase.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }))
}

// Fonction d'export multiple
export const exportToMultipleFormats = async (phases, formats = ['json', 'csv', 'markdown']) => {
  const results = {}
  
  try {
    for (const format of formats) {
      switch (format.toLowerCase()) {
        case 'json':
          results.json = exportToJSON(phases, 'processflow')
          break
        case 'csv':
          results.csv = exportToCSV(phases, 'processflow')
          break
        case 'markdown':
          results.markdown = exportToMarkdown(phases, 'processflow')
          break
        case 'pdf':
          results.pdf = await exportToPDF(phases, 'processflow')
          break
        default:
          console.warn(`Format non supporté: ${format}`)
      }
    }
    
    return results
  } catch (error) {
    console.error('Erreur lors de l\'export multiple:', error)
    throw error
  }
} 