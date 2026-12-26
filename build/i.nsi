Unicode true
!include MUI2.nsh
!include FileFunc.nsh
Name "TaskBoard"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\TaskBoard"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define K "Software\Microsoft\Windows\CurrentVersion\Uninstall\TaskBoard"
!define MUI_FINISHPAGE_RUN "$INSTDIR\TaskBoard.exe"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Romanian"
!insertmacro MUI_LANGUAGE "Dutch"
!insertmacro MUI_LANGUAGE "French"
!insertmacro MUI_LANGUAGE "German"
!insertmacro MUI_LANGUAGE "Spanish"
!insertmacro MUI_LANGUAGE "Italian"
!insertmacro MUI_LANGUAGE "Portuguese"
VIProductVersion "${VER}.0"
VIAddVersionKey /LANG=1033 "ProductName" "TaskBoard"
VIAddVersionKey /LANG=1033 "FileDescription" "TaskBoard Setup"
VIAddVersionKey /LANG=1033 "FileVersion" "${VER}"
VIAddVersionKey /LANG=1033 "LegalCopyright" "David Pomparau"
!macro STOPAPP
  nsExec::Exec 'taskkill /IM TaskBoard.exe'
  Pop $0
  Sleep 1200
  nsExec::Exec 'taskkill /F /IM TaskBoard.exe'
  Pop $0
  Sleep 400
!macroend
Section
  !insertmacro STOPAPP
  RMDir /r "$INSTDIR\resources"
  SetOutPath "$INSTDIR"
  File /r "..\w\*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\TaskBoard.lnk" "$INSTDIR\TaskBoard.exe"
  CreateShortcut "$DESKTOP\TaskBoard.lnk" "$INSTDIR\TaskBoard.exe"
  WriteRegStr HKCU "${K}" "DisplayName" "TaskBoard"
  WriteRegStr HKCU "${K}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${K}" "Publisher" "David Pomparau"
  WriteRegStr HKCU "${K}" "DisplayIcon" "$INSTDIR\TaskBoard.exe"
  WriteRegStr HKCU "${K}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  WriteRegDWORD HKCU "${K}" "EstimatedSize" $0
  WriteRegDWORD HKCU "${K}" "NoModify" 1
  WriteRegDWORD HKCU "${K}" "NoRepair" 1
SectionEnd
Section "Uninstall"
  !insertmacro STOPAPP
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  Delete "$INSTDIR\*.*"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\TaskBoard.lnk"
  Delete "$DESKTOP\TaskBoard.lnk"
  DeleteRegKey HKCU "${K}"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "com.davidpomparau.taskboard"
SectionEnd
